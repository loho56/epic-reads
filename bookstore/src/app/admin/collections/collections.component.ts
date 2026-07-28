import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CollectionService, Collection } from '../../services/collection.service';
import { BookService } from '../../services/book.service';

interface Book {
  book_id: number;
  title: string;
  price: number;
  image_url: string;
}

@Component({
  selector: 'app-collections',
  templateUrl: './collections.component.html',
  styleUrls: ['./collections.component.css']
})

export class CollectionsComponent implements OnInit {
  collections: Collection[] = [];
  collectionForm: FormGroup;
  showAddForm: boolean = false;
  showEditForm: boolean = false;
  showBookModal: boolean = false;
  isEditMode: boolean = false;
  collectionToEdit: Collection | null = null;
  books: Book[] = [];
  selectedBooks: Book[] = [];
  totalPrice: number = 0;

  constructor(
    private bookService: BookService,
    private collectionService: CollectionService,
    private fb: FormBuilder
  ) {
    this.collectionForm = this.fb.group({
      collection_name: ['', Validators.required],
      image_url: ['', Validators.required],
      products: ['', Validators.required],
      price: [0.0, [Validators.required, Validators.min(0)]]
    });    
  }

  ngOnInit() {
    this.fetchCollections();
    this.fetchBooks();
  }

  fetchCollections() {
    this.collectionService.getCollections().subscribe(response => {
      if (response.success) {
        this.collections = response.data.map(collection => ({
          ...collection,
          image_url: collection.image_url || 'default-image.jpg' // Provide a default image if missing
        }));
      } else {
        console.error('Failed to fetch collections:', response.message);
      }
    });
  }  

  fetchBooks() {
    this.bookService.getBooks().subscribe(data => (this.books = data));
  }

  startAddCollection() {
    this.showAddForm = true;
    this.showEditForm = false;
    this.isEditMode = false;
    this.collectionToEdit = null;
    this.collectionForm.reset();
    this.selectedBooks = [];
    this.totalPrice = 0;
  }

  startEditCollection(collectionId: number) {
    const collection = this.collections.find(c => c.collection_id === collectionId);
    if (collection) {
      this.showEditForm = true;
      this.showAddForm = false;
      this.isEditMode = true;
      this.collectionToEdit = collection;
      this.collectionForm.setValue({
        collection_name: collection.collection_name,
        image_url: collection.image_url,
        products: collection.products,
        price: collection.price
      });
    }
  }
  

  addCollection() {
    if (this.collectionForm.valid) {
      this.collectionService.addCollection(this.collectionForm.value).subscribe(() => {
        this.fetchCollections();
        this.cancelForm();
      });
    }
  }

  editCollection() {
    if (this.collectionForm.valid && this.collectionToEdit) {
      const updatedCollection = this.collectionForm.value;
      this.collectionService
        .editCollection(this.collectionToEdit.collection_id, updatedCollection)
        .subscribe(() => {
          this.fetchCollections();
          this.cancelForm();
        });
    }
  }

  cancelForm() {
    this.showAddForm = false;
    this.showEditForm = false;
    this.isEditMode = false;
    this.collectionToEdit = null;
    this.collectionForm.reset();
    this.selectedBooks = [];
    this.totalPrice = 0;
  }

  deleteCollection(collectionId: number) {
    this.collectionService.deleteCollection(collectionId).subscribe(() => this.fetchCollections());
  }
  
  toggleBookSelection(book: Book) {
    const index = this.selectedBooks.findIndex(b => b.book_id === book.book_id);
    if (index > -1) {
      this.selectedBooks.splice(index, 1);
    } else {
      this.selectedBooks.push(book);
    }
    this.updateTotalPrice();
  }

  isBookSelected(book: Book): boolean {
    return this.selectedBooks.some(b => b.book_id === book.book_id);
  }

  updateTotalPrice() {
    const totalBookPrice = this.selectedBooks.reduce((sum, book) => {
      const bookPrice = Number(book.price);
      if (!isNaN(bookPrice)) {
        return sum + bookPrice;
      }
      return sum;
    }, 0);

    this.totalPrice = totalBookPrice * 0.85;

    if (isNaN(this.totalPrice)) {
      this.totalPrice = 0;
    } else {
      this.totalPrice = parseFloat(this.totalPrice.toFixed(2));
    }

    this.collectionForm.patchValue({
      products: this.selectedBooks.map(b => b.book_id).join(','),
      price: this.totalPrice
    });
  }
  openBookModal() {
    this.showBookModal = true;
  }

  closeBookModal() {
    this.showBookModal = false;
  }
}
