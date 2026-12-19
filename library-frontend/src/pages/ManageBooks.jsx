import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import Navbar from '../components/Navbar';

export default function ManageBooks({ user, onLogout }) {
  const [books, setBooks] = useState([]);
  const [form, setForm] = useState({
    title: '',
    author: '',
    category: 'Academic',
    quantity: 1,
    description: '',
    publisher: '',
    publicationYear: '',
    isbn: '',
  });
  const [cover, setCover] = useState(null);
  const [msg, setMsg] = useState('');
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);

  const load = () => api.get('/api/books').then((r) => setBooks(r.data));
  useEffect(() => {
    load();
  }, []);

  const resetForm = () => {
    setForm({
      title: '',
      author: '',
      category: 'Academic',
      quantity: 1,
      description: '',
      publisher: '',
      publicationYear: '',
      isbn: '',
    });
    setCover(null);
    setEditingId(null);
  };

  const submit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    data.append('title', form.title);
    data.append('author', form.author);
    data.append('category', form.category);
    data.append('quantity', form.quantity);
    data.append('description', form.description || '');
    data.append('publisher', form.publisher || '');
    data.append('publicationYear', form.publicationYear || '');
    data.append('isbn', form.isbn || '');
    if (cover) data.append('cover', cover);

    try {
      if (editingId) {
        await api.put(`/api/books/${editingId}`, data, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        setMsg('✅ Book updated');
      } else {
        await api.post('/api/books', data, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        setMsg('✅ Book added');
      }
      resetForm();
      load();
    } catch (err) {
      setMsg('❌ Error: ' + (err.response?.data?.message || 'failed'));
    }
  };

  const startEdit = (b) => {
    setEditingId(b.id);
    setForm({
      title: b.title || '',
      author: b.author || '',
      category: b.category || 'Academic',
      quantity: b.totalQuantity || 1,
      description: b.description || '',
      publisher: b.publisher || '',
      publicationYear: b.publicationYear || '',
      isbn: b.isbn || '',
    });
    setCover(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const del = async (id) => {
    if (!window.confirm('Delete this book?')) return;
    await api.delete(`/api/books/${id}`);
    load();
  };

  const filtered = search
    ? books.filter(
        (b) =>
          b.title.toLowerCase().includes(search.toLowerCase()) ||
          b.author.toLowerCase().includes(search.toLowerCase()) ||
          b.bookCode.toLowerCase().includes(search.toLowerCase()) ||
          (b.isbn && b.isbn.toLowerCase().includes(search.toLowerCase()))
      )
    : books;

  return (
    <div>
      <Navbar
        user={user}
        onLogout={onLogout}
        links={[
          { to: '/librarian', label: 'Dashboard' },
          { to: '/librarian/books', label: 'Books' },
          { to: '/librarian/students', label: 'Students' },
        ]}
      />
      <div style={{ padding: '24px', maxWidth: '1300px', margin: '0 auto' }}>
        <h2>{editingId ? 'Update Book' : 'Add New Book'}</h2>
        {msg && <div style={styles.msg}>{msg}</div>}

        <form onSubmit={submit} style={styles.form}>
          <input
            style={styles.input}
            placeholder="Title"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <input
            style={styles.input}
            placeholder="Author"
            required
            value={form.author}
            onChange={(e) => setForm({ ...form, author: e.target.value })}
          />
          <input
            style={styles.input}
            placeholder="Publisher"
            value={form.publisher}
            onChange={(e) => setForm({ ...form, publisher: e.target.value })}
          />
          <input
            style={styles.input}
            type="number"
            placeholder="Publication Year (e.g. 2020)"
            value={form.publicationYear}
            onChange={(e) => setForm({ ...form, publicationYear: e.target.value })}
          />
          <input
            style={styles.input}
            placeholder="ISBN"
            value={form.isbn}
            onChange={(e) => setForm({ ...form, isbn: e.target.value })}
          />
          <select
            style={styles.input}
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            <option>Academic</option>
            <option>Literature</option>
            <option>Science</option>
            <option>History</option>
            <option>Technology</option>
          </select>
          <input
            style={styles.input}
            type="number"
            min="1"
            placeholder="Quantity"
            value={form.quantity}
            onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })}
          />
          <textarea
            style={{ ...styles.input, gridColumn: 'span 2' }}
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <input
            style={{ gridColumn: 'span 2' }}
            type="file"
            accept="image/*"
            onChange={(e) => setCover(e.target.files[0])}
          />
          <div style={{ gridColumn: 'span 2', display: 'flex', gap: '8px' }}>
            <button style={styles.btn} type="submit">
              {editingId ? 'Update Book' : 'Add Book'}
            </button>
            {editingId && (
              <button type="button" style={styles.cancelBtn} onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>
        </form>

        <h3 style={{ marginTop: '32px' }}>All Books ({books.length})</h3>
        <input
          style={{ ...styles.input, width: '100%', marginBottom: '12px' }}
          placeholder="🔍 Search by title / author / code / ISBN..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div style={{ overflowX: 'auto' }}>
          <table style={styles.table}>
            <thead>
              <tr style={{ background: '#f5f5f5' }}>
                <th style={styles.th}>Code</th>
                <th style={styles.th}>Title</th>
                <th style={styles.th}>Author</th>
                <th style={styles.th}>Publisher</th>
                <th style={styles.th}>Year</th>
                <th style={styles.th}>ISBN</th>
                <th style={styles.th}>Category</th>
                <th style={styles.th}>Stock</th>
                <th style={styles.th}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((b) => (
                <tr key={b.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={styles.td}>{b.bookCode}</td>
                  <td style={styles.td}><b>{b.title}</b></td>
                  <td style={styles.td}>{b.author}</td>
                  <td style={styles.td}>{b.publisher || '—'}</td>
                  <td style={styles.td}>{b.publicationYear || '—'}</td>
                  <td style={styles.td}>{b.isbn || '—'}</td>
                  <td style={styles.td}>{b.category}</td>
                  <td style={styles.td}>
                    {b.availableQuantity}/{b.totalQuantity}
                  </td>
                  <td style={styles.td}>
                    <button style={styles.editBtn} onClick={() => startEdit(b)}>
                      Edit
                    </button>
                    <button style={styles.delBtn} onClick={() => del(b.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const styles = {
  form: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '12px',
    background: '#fff',
    padding: '20px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
  },
  input: {
    padding: '10px',
    borderRadius: '6px',
    border: '1px solid #ddd',
    fontSize: '14px',
  },
  btn: {
    flex: 1,
    padding: '12px',
    background: '#1976d2',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: 600,
  },
  cancelBtn: {
    padding: '12px 20px',
    background: '#e5e7eb',
    color: '#111',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: 600,
  },
  msg: {
    background: '#dcfce7',
    color: '#166534',
    padding: '10px',
    borderRadius: '8px',
    marginBottom: '16px',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    background: '#fff',
    borderRadius: '8px',
    overflow: 'hidden',
    marginTop: '12px',
  },
  th: { padding: '10px', textAlign: 'left', fontSize: '12px', color: '#555' },
  td: { padding: '10px', fontSize: '13px' },
  editBtn: {
    padding: '5px 10px',
    background: '#1976d2',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px',
    marginRight: '4px',
  },
  delBtn: {
    padding: '5px 10px',
    background: '#c00',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px',
  },
};