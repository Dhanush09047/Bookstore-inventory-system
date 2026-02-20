// Generic master-data helper used by authors/categories/publishers/suppliers pages
async function fetchList(apiPath, containerId, fieldsToShow) {
    const res = await fetch(apiPath);
    const data = await res.json();
    const tbody = document.getElementById(containerId);
    tbody.innerHTML = '';
    if (!data || data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="3">No records</td></tr>';
        return;
    }
    data.forEach(row => {
        const tr = document.createElement('tr');
        fieldsToShow.forEach(f => {
            const td = document.createElement('td');
            td.textContent = row[f] || '';
            tr.appendChild(td);
        });
        const td = document.createElement('td');
        const del = document.createElement('button');
        del.className = 'danger';
        del.textContent = 'Delete';
        del.onclick = async () => {
            if (!confirm('Delete this record?')) return;
            await fetch(apiPath + '/' + row.id, {method:'DELETE'});
            fetchList(apiPath, containerId, fieldsToShow);
        };
        td.appendChild(del);
        tr.appendChild(td);
        tbody.appendChild(tr);
    });
}

async function postRecord(apiPath, formId, listApi, containerId, fields) {
    const form = document.getElementById(formId);
    const inputs = form.querySelectorAll('input');
    const payload = {};
    inputs.forEach(i => { if (i.name) payload[i.name] = i.value; });
    await fetch(apiPath, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload)});
    inputs.forEach(i=>i.value='');
    fetchList(listApi, containerId, fields);
}
