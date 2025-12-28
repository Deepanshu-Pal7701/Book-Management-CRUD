// Book Management App - Vanilla JavaScript

// State
let books = [
  { id: '1', title: 'The Great Gatsby', author: 'F. Scott Fitzgerald' },
  { id: '2', title: 'To Kill a Mockingbird', author: 'Harper Lee' },
  { id: '3', title: '1984', author: 'George Orwell' },
];
let editingBookId = null;

// DOM Elements
const booksGrid = document.getElementById('booksGrid');
const emptyState = document.getElementById('emptyState');
const searchContainer = document.getElementById('searchContainer');
const searchInput = document.getElementById('searchInput');
const bookCount = document.getElementById('bookCount');
const addBookBtn = document.getElementById('addBookBtn');
const emptyAddBtn = document.getElementById('emptyAddBtn');
const modalOverlay = document.getElementById('modalOverlay');
const bookModal = document.getElementById('bookModal');
const modalTitle = document.getElementById('modalTitle');
const bookForm = document.getElementById('bookForm');
const bookTitleInput = document.getElementById('bookTitle');
const bookAuthorInput = document.getElementById('bookAuthor');
const modalClose = document.getElementById('modalClose');
const cancelBtn = document.getElementById('cancelBtn');
const saveBtn = document.getElementById('saveBtn');
const emptyTitle = document.getElementById('emptyTitle');
const emptyDescription = document.getElementById('emptyDescription');
const toastContainer = document.getElementById('toastContainer');

// Generate unique ID
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Show toast notification
function showToast(title, description) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `
    <div class="toast-title">${title}</div>
    <div class="toast-description">${description}</div>
  `;
  toastContainer.appendChild(toast);

  // Remove toast after 3 seconds
  setTimeout(() => {
    toast.style.animation = 'slideIn 0.3s ease reverse';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// Render books
function renderBooks(filteredBooks = null) {
  const booksToRender = filteredBooks !== null ? filteredBooks : books;
  
  // Update book count
  bookCount.textContent = books.length;
  
  // Show/hide search bar
  if (books.length > 0) {
    searchContainer.classList.remove('hidden');
  } else {
    searchContainer.classList.add('hidden');
  }
  
  // Handle empty states
  if (books.length === 0) {
    booksGrid.classList.add('hidden');
    emptyState.classList.add('visible');
    emptyTitle.textContent = 'Your library is empty';
    emptyDescription.textContent = 'Start building your collection by adding your first book.';
    emptyAddBtn.classList.remove('hidden');
    return;
  }
  
  if (booksToRender.length === 0) {
    booksGrid.classList.add('hidden');
    emptyState.classList.add('visible');
    emptyTitle.textContent = 'No books found';
    emptyDescription.textContent = 'Try adjusting your search terms.';
    emptyAddBtn.classList.add('hidden');
    return;
  }
  
  // Show books grid
  emptyState.classList.remove('visible');
  booksGrid.classList.remove('hidden');
  
  // Render book cards
  booksGrid.innerHTML = booksToRender.map(book => `
    <div class="book-card" data-id="${book.id}">
      <div class="book-card-header">
        <div class="book-info">
          <h3 class="book-title">${escapeHtml(book.title)}</h3>
          <p class="book-author">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
            </svg>
            ${escapeHtml(book.author)}
          </p>
        </div>
        <div class="book-actions">
          <button class="btn btn-ghost btn-icon edit-btn" title="Edit">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/>
            </svg>
          </button>
          <button class="btn btn-ghost btn-icon delete-btn" title="Delete">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 6h18"/>
              <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/>
              <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
              <line x1="10" x2="10" y1="11" y2="17"/>
              <line x1="14" x2="14" y1="11" y2="17"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  `).join('');
  
  // Add event listeners to book cards
  document.querySelectorAll('.edit-btn').forEach(btn => {
    btn.addEventListener('click', handleEditClick);
  });
  
  document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', handleDeleteClick);
  });
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Open modal
function openModal(isEdit = false) {
  modalOverlay.classList.add('visible');
  modalTitle.textContent = isEdit ? 'Edit Book' : 'Add New Book';
  saveBtn.textContent = isEdit ? 'Save Changes' : 'Save Book';
  
  if (!isEdit) {
    bookTitleInput.value = '';
    bookAuthorInput.value = '';
    editingBookId = null;
  }
  
  bookTitleInput.focus();
}

// Close modal
function closeModal() {
  modalOverlay.classList.remove('visible');
  editingBookId = null;
  bookTitleInput.value = '';
  bookAuthorInput.value = '';
}

// Handle edit click
function handleEditClick(e) {
  const card = e.target.closest('.book-card');
  const bookId = card.dataset.id;
  const book = books.find(b => b.id === bookId);
  
  if (book) {
    editingBookId = bookId;
    bookTitleInput.value = book.title;
    bookAuthorInput.value = book.author;
    openModal(true);
  }
}

// Handle delete click
function handleDeleteClick(e) {
  const card = e.target.closest('.book-card');
  const bookId = card.dataset.id;
  const book = books.find(b => b.id === bookId);
  
  if (book && confirm(`Are you sure you want to delete "${book.title}"?`)) {
    books = books.filter(b => b.id !== bookId);
    renderBooks();
    showToast('Book removed', `"${book.title}" has been removed from your library.`);
  }
}

// Handle form submit
function handleFormSubmit(e) {
  e.preventDefault();
  
  const title = bookTitleInput.value.trim();
  const author = bookAuthorInput.value.trim();
  
  if (!title || !author) return;
  
  if (editingBookId) {
    // Update existing book
    books = books.map(book => 
      book.id === editingBookId 
        ? { ...book, title, author }
        : book
    );
    showToast('Book updated', `"${title}" has been updated successfully.`);
  } else {
    // Add new book
    const newBook = {
      id: generateId(),
      title,
      author
    };
    books.push(newBook);
    showToast('Book added', `"${title}" has been added to your library.`);
  }
  
  closeModal();
  renderBooks();
}

// Handle search
function handleSearch(e) {
  const query = e.target.value.toLowerCase().trim();
  
  if (!query) {
    renderBooks();
    return;
  }
  
  const filteredBooks = books.filter(book =>
    book.title.toLowerCase().includes(query) ||
    book.author.toLowerCase().includes(query)
  );
  
  renderBooks(filteredBooks);
}

// Event listeners
addBookBtn.addEventListener('click', () => openModal(false));
emptyAddBtn.addEventListener('click', () => openModal(false));
modalClose.addEventListener('click', closeModal);
cancelBtn.addEventListener('click', closeModal);
bookForm.addEventListener('submit', handleFormSubmit);
searchInput.addEventListener('input', handleSearch);

// Close modal on overlay click
modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) {
    closeModal();
  }
});

// Close modal on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modalOverlay.classList.contains('visible')) {
    closeModal();
  }
});

// Initial render
renderBooks();
