// ----------------------
// Initialization
// ----------------------
const modalElement = document.getElementById('employeeModal');
const modal = new bootstrap.Modal(modalElement);
const tableElement = $('#employee-table');
let dataTable = null;

// ----------------------
// DataTable
// ----------------------
function initDataTable() {
    try {
        dataTable = tableElement.DataTable({
            responsive: { details: { type: 'column', target: 0 } },
            columnDefs: [
                { className: 'control', orderable: false, targets: 0 },
                { responsivePriority: 1, targets: 2 },
                { responsivePriority: 2, targets: 1 },
                { responsivePriority: 3, targets: 3 },
                { orderable: false, targets: 4 }
            ],
            pageLength: 5,
            lengthMenu: [5, 10, 25, 50, 100],
            dom:
                "<'row'<'col-sm-12 col-md-6'l><'col-sm-12 col-md-6'f>>" +
                "<'row'<'col-sm-12'tr>>" +
                "<'row'<'col-sm-12 col-md-5'i><'col-sm-12 col-md-7'p>>",
            initComplete: function () {
                populatePositionOptionsFromTable();
                fetchPositionsFromServer().catch(() => { });
            }
        });
    } catch (err) {
        console.error('DataTable init error', err);
    }
}

// ----------------------
// Position filter helpers
// ----------------------
function populatePositionOptionsFromTable() {
    const select = document.getElementById('filter-position');
    if (!select) return;

    let values = [];
    try {
        values = dataTable ? dataTable.column(3).data().toArray() : [];
    } catch (e) {
        values = Array.from(document.querySelectorAll('#employee-table tbody tr td:nth-child(4)'))
            .map(td => td.textContent.trim());
    }

    const seen = {};
    values.forEach(v => {
        if (v && String(v).trim()) seen[String(v).trim()] = true;
    });

    select.innerHTML = '<option value="">All positions</option>';
    Object.keys(seen).sort().forEach(p => {
        const opt = document.createElement('option');
        opt.value = p;
        opt.textContent = p;
        select.appendChild(opt);
    });
}

async function fetchPositionsFromServer() {
    const select = document.getElementById('filter-position');
    if (!select) return;
    try {
        const res = await fetch('/api/employee/positions', { cache: 'no-store' });
        if (!res.ok) throw new Error('network');
        const positions = await res.json();
        select.innerHTML = '<option value="">All positions</option>';
        if (Array.isArray(positions)) {
            positions.forEach(p => {
                const opt = document.createElement('option');
                opt.value = p;
                opt.textContent = p;
                select.appendChild(opt);
            });
        }
    } catch (e) {
        console.debug('Could not refresh positions', e);
    }
}

// ----------------------
// Table row helpers
// ----------------------
function findRowById(id) {
    if (dataTable) {
        const idxs = dataTable.rows().indexes().toArray();
        for (let i = 0; i < idxs.length; i++) {
            const row = dataTable.row(idxs[i]);
            const $node = $(row.node());
            const idText = $node.find('td').eq(1).text().trim();
            if (idText === String(id)) return row;
        }
    }

    const rows = document.querySelectorAll('#employee-table tbody tr');
    for (let i = 0; i < rows.length; i++) {
        const r = rows[i];
        const btn = r.querySelector('.view-link, .btn-delete');
        if (btn && btn.dataset.id && btn.dataset.id === String(id)) {
            return { node: () => r, remove: () => r.remove() };
        }
        const idCell = r.querySelectorAll('td')[1];
        if (idCell && idCell.textContent.trim() === String(id)) {
            return { node: () => r, remove: () => r.remove() };
        }
    }

    return null;
}

// ----------------------
// API actions (delete)
// ----------------------
async function deleteEmployee(id) {
    const rowApi = findRowById(id);
    try {
        const res = await fetch(`/api/employee/delete-employee/${id}`, { method: 'DELETE' });
        if (!res.ok) {
            const txt = await res.text();
            throw new Error(txt || 'Delete failed');
        }

        if (dataTable && rowApi && rowApi.remove) {
            rowApi.remove().draw(false);
        } else if (rowApi && rowApi.remove) {
            rowApi.remove();
        }

        populatePositionOptionsFromTable();
        fetchPositionsFromServer().catch(() => { });
    } catch (err) {
        alert(err);
    }
}

// ----------------------
// Utilities
// ----------------------
function formatNumberForDisplay(value) {
    if (value === null || value === undefined || value === '') return '';
    const n = Number(value);
    if (Number.isNaN(n)) return '';
    return new Intl.NumberFormat('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(n);
}

function onSalaryInput(e) {
    const el = e.target;
    const raw = el.value || '';
    const cleaned = raw.replace(/[^0-9.]/g, '');
    const parts = cleaned.split('.');
    let intPart = parts[0] || '';
    let decPart = parts[1] || '';
    if (decPart.length > 2) decPart = decPart.slice(0, 2);
    intPart = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    el.value = decPart ? intPart + '.' + decPart : intPart;
    try { el.setSelectionRange(el.value.length, el.value.length); } catch (_) { }
}

const salaryInput = document.getElementById('employee-salary');
if (salaryInput) salaryInput.addEventListener('input', onSalaryInput);

// ----------------------
// Modal (open/clear) and title
// ----------------------
async function openEmployee(id) {
    try {
        const res = await fetch(`/api/employee/${id}`);
        if (!res.ok) throw new Error('Not found');
        const emp = await res.json();
        document.getElementById('employee-id').value = emp.id;
        document.getElementById('employee-firstname').value = emp.firstName || '';
        document.getElementById('employee-lastname').value = emp.lastName || '';
        document.getElementById('employee-email').value = emp.email || '';
        document.getElementById('employee-position').value = emp.position || '';
        document.getElementById('employee-datehired').value = emp.dateHired ? emp.dateHired.substring(0, 10) : '';
        document.getElementById('employee-salary').value = emp.salary != null ? formatNumberForDisplay(emp.salary) : '';

        const titleEl = document.getElementById('employeeModalLabel');
        if (titleEl) titleEl.textContent = `Employee Detail: ${emp.id}`;

        modal.show();
    } catch (err) {
        alert(err);
    }
}

function clearForm() {
    const ids = ['employee-id', 'employee-firstname', 'employee-lastname', 'employee-email', 'employee-position', 'employee-datehired', 'employee-salary'];
    ids.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });

    const titleEl = document.getElementById('employeeModalLabel');
    if (titleEl) titleEl.textContent = 'Add Employee';
}

// ----------------------
// Save (create/update)
// ----------------------
function saveEmployee() {
    const idVal = document.getElementById('employee-id').value;
    const idn = idVal ? parseInt(idVal, 10) : 0;

    const rawSalary = document.getElementById('employee-salary').value || '';
    let salaryNumber = null;
    if (rawSalary.trim() !== '') {
        const cleanedSalary = rawSalary.replace(/,/g, '');
        salaryNumber = cleanedSalary === '' ? null : parseFloat(cleanedSalary);
        if (Number.isNaN(salaryNumber)) salaryNumber = null;
    }

    const payload = {
        id: idn,
        firstName: document.getElementById('employee-firstname').value,
        lastName: document.getElementById('employee-lastname').value,
        email: document.getElementById('employee-email').value,
        position: document.getElementById('employee-position').value,
        dateHired: document.getElementById('employee-datehired').value,
        salary: salaryNumber
    };

    let url = '/api/employee/create-employee';
    let method = 'POST';
    if (idn && idn > 0) {
        url = '/api/employee/update-employee/' + idn;
        method = 'PUT';
    }

    fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    })
        .then(res => {
            if (!res.ok) return res.text().then(t => { throw new Error(t || res.statusText); });
            return idn && idn > 0 ? fetch('/api/employee/' + idn).then(r => { if (!r.ok) throw new Error('fetch failed'); return r.json(); }) : res.json();
        })
        .then(saved => {
            modal.hide();
            if (!saved || !saved.id) {
                fetchPositionsFromServer().catch(() => { });
                location.reload();
                return;
            }
            const rowApi = findRowById(saved.id);
            if (dataTable && rowApi && rowApi.node) {
                const $n = $(rowApi.node());
                $n.find('td').eq(2).find('.view-link').text((saved.firstName || '') + ' ' + (saved.lastName || ''));
                $n.find('td').eq(3).text(saved.position || '');
                dataTable.row($n).invalidate().draw(false);
            } else {
                location.reload();
                return;
            }
            populatePositionOptionsFromTable();
            fetchPositionsFromServer().catch(() => { });
        })
        .catch(err => alert(err));
}

// ----------------------
// DOM events
// ----------------------
document.body.addEventListener('click', function (ev) {
    const view = ev.target.closest && ev.target.closest('.view-link');
    if (view) { ev.preventDefault(); const id = view.dataset.id; if (id) openEmployee(id); return; }
    const del = ev.target.closest && ev.target.closest('.btn-delete');
    if (del) { ev.preventDefault(); const id = del.dataset.id; if (!id) return; if (!confirm('Delete this employee?')) return; deleteEmployee(id); }
});

const addButton = document.getElementById('btn-add-employee');
if (addButton) addButton.addEventListener('click', function (e) { e.preventDefault(); clearForm(); modal.show(); });

const form = document.getElementById('employee-form');
if (form) form.addEventListener('submit', function (e) { e.preventDefault(); saveEmployee(); });

// ----------------------
// Init
// ----------------------
initDataTable();

// ----------------------
// Search wiring
// ----------------------
(function () {
    const interval = 120;
    function wire() {
        if (!$.fn.dataTable) return false;
        if (!$.fn.dataTable.isDataTable('#employee-table')) return false;

        const table = $('#employee-table').DataTable();

        if (!window._nameIdSearch) {
            $.fn.dataTable.ext.search.push(function (settings, data) {
                if (settings.nTable.id !== 'employee-table') return true;
                const q = (document.getElementById('search-box').value || '').trim().toLowerCase();
                if (!q) return true;
                const idText = (data[1] || '').toString().toLowerCase();
                const nameText = (data[2] || '').toString().toLowerCase();
                return idText.includes(q) || nameText.includes(q);
            });
            window._nameIdSearch = true;
        }

        $('#search-box').off('input.dt').on('input.dt', function () { table.draw(); });
        $('#filter-position').off('change.dt').on('change.dt', function () {
            table.column(3).search(this.value || '').draw();
        });

        return true;
    }

    const handle = setInterval(function () { if (wire()) clearInterval(handle); }, interval);
    setTimeout(() => clearInterval(handle), 10000);
})();