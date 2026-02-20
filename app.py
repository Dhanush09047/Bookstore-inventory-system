from flask import Flask, request, jsonify, send_from_directory
from config import supabase

app = Flask(__name__)

# Serve frontend
@app.route("/")
def home():
    return send_from_directory(".", "index.html")

@app.route("/<path:path>")
def static_files(path):
    return send_from_directory(".", path)

# ---------------- BOOK APIs ----------------

@app.route("/api/books", methods=["GET"])
def get_books():
    data = supabase.table("books").select("*").execute()
    return jsonify(data.data)

@app.route("/api/books", methods=["POST"])
def add_book():
    book = request.json
    supabase.table("books").insert(book).execute()
    return jsonify({"message": "Book added successfully"})

@app.route("/api/books/<book_id>", methods=["DELETE"])
def delete_book(book_id):
    supabase.table("books").delete().eq("id", book_id).execute()
    return jsonify({"message": "Book deleted"})

@app.route("/api/books/<book_id>", methods=["PUT"])
def update_book(book_id):
    book = request.json
    supabase.table("books").update(book).eq("id", book_id).execute()
    return jsonify({"message": "Book updated"})
# ---------------- MASTER DATA APIs ----------------

@app.route("/api/authors", methods=["GET", "POST"])
def authors():
    if request.method == "POST":
        supabase.table("authors").insert(request.json).execute()
        return jsonify({"message": "Author added"})
    return jsonify(supabase.table("authors").select("*").execute().data)

@app.route("/api/categories", methods=["GET", "POST"])
def categories():
    if request.method == "POST":
        supabase.table("categories").insert(request.json).execute()
        return jsonify({"message": "Category added"})
    return jsonify(supabase.table("categories").select("*").execute().data)

@app.route("/api/publishers", methods=["GET", "POST"])
def publishers():
    if request.method == "POST":
        supabase.table("publishers").insert(request.json).execute()
        return jsonify({"message": "Publisher added"})
    return jsonify(supabase.table("publishers").select("*").execute().data)

@app.route("/api/suppliers", methods=["GET", "POST"])
def suppliers():
    if request.method == "POST":
        supabase.table("suppliers").insert(request.json).execute()
        return jsonify({"message": "Supplier added"})
    return jsonify(supabase.table("suppliers").select("*").execute().data)


@app.route('/api/login', methods=['POST'])
def login():
    payload = request.json or {}
    email = payload.get('email')
    password = payload.get('password')
    if not email or not password:
        return jsonify({'error': 'Missing credentials'}), 400

    # simple user lookup in `users` table
    res = supabase.table('users').select('*').eq('email', email).execute()
    users = res.data or []
    if not users:
        return jsonify({'error': 'User not found'}), 404

    user = users[0]
    # NOTE: assumes plain-text password field named `password` in DB
    if str(user.get('password')) != str(password):
        return jsonify({'error': 'Invalid credentials'}), 401

    # return minimal user info (do not include password)
    safe_user = {k: v for k, v in user.items() if k != 'password'}
    return jsonify({'message': 'OK', 'user': safe_user})

# ---------------- RUN ----------------

if __name__ == "__main__":
    app.run(debug=False)