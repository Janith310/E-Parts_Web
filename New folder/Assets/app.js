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