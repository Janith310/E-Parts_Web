const API_URL = 'api/search.php';

let activeVehicleId = null;
let debounceTimer = null;

const chassisInput = document.getElementById('chassisInput');
const autocompleteList = document.getElementById('autocompleteList');
const makeSelect = document.getElementById('makeSelect');
const modelSelect = document.getElementById('modelSelect');
const chassisSelect = document.getElementById('chassisSelect');
const categorySelect = document.getElementById('categorySelect');
const resultsSection = document.getElementById('resultsSection');
const vehicleTitle = document.getElementById('vehicleTitle');
const vehicleMeta = document.getElementById('vehicleMeta');
const partsTableBody = document.getElementById('partsTableBody');

document.addEventListener('DOMContentLoaded', loadMakes);

async function fetchJSON(params) {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_URL}?${query}`);
    return res.json();
}

chassisInput.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    const q = chassisInput.value.trim();

    if (q.length < 2) {
        autocompleteList.classList.add('hidden');
        return;
    }

    debounceTimer = setTimeout(async () => {
        const res = await fetchJSON({ action: 'autocomplete', q });
        if (res.status !== 'success' || res.data.length === 0) {
            autocompleteList.innerHTML = `<div class="autocomplete-item"><span>No matching chassis code found</span></div>`;
            autocompleteList.classList.remove('hidden');
            return;
        }

        autocompleteList.innerHTML = res.data.map(v => `
            <div class="autocomplete-item" data-id="${v.id}">
                <div>
                    <strong>${v.chassis_code}</strong> — ${v.make} ${v.model}
                </div>
                <span>Engine: ${v.engine_code || 'N/A'} (${v.year_from}–${v.year_to})</span>
            </div>
        `).join('');

        autocompleteList.classList.remove('hidden');

        autocompleteList.querySelectorAll('.autocomplete-item[data-id]').forEach(item=>{
            item.addEventListener('click', ()=>{
                const vehicleId=item.getAttribute('data-id');
                autocompleteList.classList.add('hidden');
                chassisInput.value=item.querySelector('strong').textContent;
                categorySelect.value='All';
                loadPartsForVehicle(vehicleId);
            });
        });
    },200);
});

document.addEventListener('click',(e)=>{
    if (!e.target.closest('.autocompete-wrapper')){
        autocompleteList.classList.add('hidden');
    }
})

async function loadMakes(){
    const res=await fetchJSON({action:'makes'});
    if (res.status==='success'){
        res.data.forEach(make=>{
            makeSelect.insertAdjacentHTML('beforeend', '<option value="${make}">${make}</option>');
        });
    }
}

makeSelect.addEventListener('change',async()=>{
    const make=makeSelect.value;
    modelSelect.innerHTML = '<option value="">Select Model</option>';
    chassisSelect.innerHTML = '<option value="">Select Chassis</option>';
    modelSelect.disabled = true;
    chassisSelect.disabled = true;

    if (!make) return;

    const res = await fetchJSON({ action: 'models', make });
    if (res.status === 'success') {
        res.data.forEach(model => {
            modelSelect.insertAdjacentHTML('beforeend', `<option value="${model}">${model}</option>`);
        });
        modelSelect.disabled = false;
    }
});

modelSelect.addEventListener('change', async () => {
    const make = makeSelect.value;
    const model = modelSelect.value;
    chassisSelect.innerHTML = '<option value="">Select Chassis</option>';
    chassisSelect.disabled = true;

    if (!model) return;

    const res = await fetchJSON({ action: 'chassis', make, model });
    if (res.status === 'success') {
        res.data.forEach(v => {
            const label = `${v.chassis_code} (${v.engine_code || 'Any'} | ${v.year_from}–${v.year_to})`;
            chassisSelect.insertAdjacentHTML('beforeend', `<option value="${v.id}">${label}</option>`);
        });
        chassisSelect.disabled = false;
    }
});

chassisSelect.addEventListener('change', () => {
    const vehicleId = chassisSelect.value;
    if (vehicleId) {
        chassisInput.value = '';
        categorySelect.value = 'All';
        loadPartsForVehicle(vehicleId);
    }
});

categorySelect.addEventListener('change', ()=>{
    if (activeVehicleId){
        loadPartsForVehicle(activeVehicleId, categorySelect.value);
    }
});
async function loadPartsForVehicle(vehicleId, category = 'All') {
    activeVehicleId = vehicleId;
    const res = await fetchJSON({ action: 'parts', vehicle_id: vehicleId, category });

    if (res.status !== 'success') return;

    const v = res.vehicle;
    vehicleTitle.textContent = `${v.make} ${v.model} — Chassis ${v.chassis_code}`;
    vehicleMeta.textContent = `Engine Code: ${v.engine_code || 'N/A'}  •  Production Years: ${v.year_from} – ${v.year_to}`;

    if (res.parts.length === 0) {
        partsTableBody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align:center; padding:28px; color:#64748b;">
                    No parts listed in this category for <strong>${v.chassis_code}</strong>.
                </td>
            </tr>
        `;