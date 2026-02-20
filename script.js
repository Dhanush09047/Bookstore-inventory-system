const API = "/api/books";

let currentSchema = null;

function makeInput(name, value = "") {
    const wrapper = document.createElement("div");
    wrapper.className = "field";
    const label = document.createElement("label");
    label.textContent = name;
    const input = document.createElement("input");
    input.name = name;
    input.value = value === null || value === undefined ? "" : value;
    wrapper.appendChild(label);
    wrapper.appendChild(input);
    return wrapper;
}

async function loadBooks() {
    const res = await fetch(API);
    const books = await res.json();

    const tbody = document.getElementById("books");
    const thead = document.getElementById("booksHead");
    tbody.innerHTML = "";
    thead.innerHTML = "";

    if (!books || books.length === 0) {
        thead.innerHTML = `<tr><th>No books found</th></tr>`;
        buildAddForm([]);
        return;
    }

    // derive schema from first book (preserves order)
    currentSchema = Object.keys(books[0]);

    // build header
    const headerRow = document.createElement("tr");
    currentSchema.forEach(k => {
        const th = document.createElement("th");
        th.textContent = k;
        headerRow.appendChild(th);
    });
    const act = document.createElement("th");
    act.textContent = "Action";
    headerRow.appendChild(act);
    thead.appendChild(headerRow);

    // rows
    books.forEach(book => {
        const tr = document.createElement("tr");
        currentSchema.forEach(k => {
            const td = document.createElement("td");
            td.textContent = book[k] === null || book[k] === undefined ? "" : book[k];
            tr.appendChild(td);
        });

        const td = document.createElement("td");
        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.onclick = () => openEditModal(book);
        const delBtn = document.createElement("button");
        delBtn.textContent = "Delete";
        delBtn.className = "danger";
        delBtn.onclick = () => deleteBook(book.id);
        td.appendChild(editBtn);
        td.appendChild(delBtn);
        tr.appendChild(td);

        tbody.appendChild(tr);
    });

    buildAddForm(currentSchema);
}

function buildAddForm(schema) {
    const container = document.getElementById("addForm");
    container.innerHTML = "";
    const addButton = document.createElement("button");
    addButton.textContent = "Add Book";
    addButton.onclick = addBook;

    if (!schema || schema.length === 0) {
        // default small form
        container.appendChild(makeInput("title"));
        container.appendChild(makeInput("price"));
        container.appendChild(makeInput("quantity"));
        container.appendChild(addButton);
        return;
    }

    // build inputs for all schema keys except id
    schema.forEach(k => {
        if (k === "id") return;
        container.appendChild(makeInput(k));
    });
    container.appendChild(addButton);
}

async function addBook() {
    const container = document.getElementById("addForm");
    const inputs = container.querySelectorAll("input");
    const book = {};
    inputs.forEach(i => {
        if (i.name) book[i.name] = i.value;
    });

    await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(book)
    });

    loadBooks();
}

async function deleteBook(id) {
    if (!confirm("Delete this book?")) return;
    await fetch(`${API}/${id}`, { method: "DELETE" });
    loadBooks();
}

function openEditModal(book) {
    const modal = document.getElementById("editModal");
    const form = document.getElementById("editForm");
    form.innerHTML = "";
    currentSchema.forEach(k => {
        if (k === "id") {
            const hidden = document.createElement("input");
            hidden.type = "hidden";
            hidden.name = "id";
            hidden.value = book[k] || "";
            form.appendChild(hidden);
            return;
        }
        form.appendChild(makeInput(k, book[k]));
    });

    document.getElementById("saveEdit").onclick = async (e) => {
        e.preventDefault();
        const data = {};
        const inputs = form.querySelectorAll("input");
        let id = null;
        inputs.forEach(i => {
            if (i.name === "id") id = i.value;
            else data[i.name] = i.value;
        });
        if (!id) return alert("Missing id");
        await fetch(`${API}/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });
        closeEditModal();
        loadBooks();
    };

    document.getElementById("cancelEdit").onclick = (e) => { e.preventDefault(); closeEditModal(); };

    modal.classList.remove("hidden");
}

function closeEditModal() {
    document.getElementById("editModal").classList.add("hidden");
}

loadBooks();