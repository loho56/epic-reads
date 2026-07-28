import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CollectionService, Collection, Book } from '../../services/collection.service';
import { BookService } from '../../services/book.service';

@Component({
  selector: 'app-collections',
  templateUrl: './collections.component.html',
  styleUrls: ['./collections.component.css'],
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
      price: [0.0, [Validators.required, Validators.min(0)]],
    });
  }

  ngOnInit() {
    this.fetchCollections();
    this.fetchBooks();
  }

  fetchCollections() {
    this.collectionService.getCollections().subscribe((response) => {
      if (response.success) {
        this.collections = response.data;
      } else {
        console.error('Failed to fetch collections:', response.message);
      }
    });
  }

  fetchBooks() {
    this.bookService.getBooks().subscribe((data) => (this.books = data));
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
    const collection = this.collections.find((c) => c.collection_id === collectionId);
    if (collection) {
      this.showEditForm = true;
      this.showAddForm = false;
      this.isEditMode = true;
      this.collectionToEdit = collection;

      // Use the books array from the collection
      this.selectedBooks = collection.books;

      // Update the form values
      this.collectionForm.setValue({
        collection_name: collection.collection_name,
        image_url: collection.image_url,
        price: collection.price,
      });

      // Update the total price
      this.updateTotalPrice();

      // Debugging logs
      console.log('Collection to edit:', collection);
      console.log('Selected Books:', this.selectedBooks);
      console.log('Form Value:', this.collectionForm.value);
    }
  }

  addCollection(event?: Event) {
    if (event) {
      event.preventDefault(); // Prevent default form submission
    }
  
    if (this.collectionForm.valid) {
      // Transform the selectedBooks array into a comma-separated string of book IDs
      const products = this.selectedBooks.map(book => book.book_id).join(',');
  
      // Prepare the data to match the backend's expectations
      const collection = {
        collection_name: this.collectionForm.value.collection_name,
        image_url: this.collectionForm.value.image_url,
        price: this.collectionForm.value.price,
        products: products // Send the comma-separated string of book IDs
      };
  
      console.log('Submitting collection:', collection); // Debugging log
  
      this.collectionService.addCollection(collection).subscribe(
        (response) => {
          console.log('Collection added successfully:', response); // Debugging log
          this.fetchCollections(); // Refresh the collection list
          this.cancelForm(); // Reset the form
        },
        (error) => {
          console.error('Error adding collection:', error); // Debugging log
        }
      );
    } else {
      console.log('Form is invalid'); // Debugging log
    }
  }
  

  editCollection(event?: Event) {
    if (event) {
      event.preventDefault(); // Prevent default form submission
    }
  
    if (this.collectionForm.valid && this.collectionToEdit) {
      // Transform the selectedBooks array into a comma-separated string of book IDs
      const products = this.selectedBooks.map(book => book.book_id).join(',');
  
      // Prepare the data to match the backend's expectations
      const updatedCollection = {
        collection_name: this.collectionForm.value.collection_name,
        image_url: this.collectionForm.value.image_url,
        price: this.collectionForm.value.price,
        products: products // Send the comma-separated string of book IDs
      };
  
      console.log('Submitting updated collection:', updatedCollection); // Debugging log
  
      this.collectionService
        .editCollection(this.collectionToEdit.collection_id, updatedCollection)
        .subscribe(
          (response) => {
            console.log('Collection updated successfully:', response); // Debugging log
            this.fetchCollections(); // Refresh the collection list
            this.cancelForm(); // Reset the form
          },
          (error) => {
            console.error('Error updating collection:', error); // Debugging log
          }
        );
    } else {
      console.log('Form is invalid or no collection to edit'); // Debugging log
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
    const index = this.selectedBooks.findIndex((b) => b.book_id === book.book_id);
    if (index > -1) {
      this.selectedBooks.splice(index, 1);
    } else {
      this.selectedBooks.push(book);
    }
    this.updateTotalPrice();
  }

  isBookSelected(book: Book): boolean {
    return this.selectedBooks.some((b) => b.book_id === book.book_id);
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
      price: this.totalPrice,
    });
  }

  openBookModal() {
    this.showBookModal = true;
  }

  closeBookModal() {
    this.showBookModal = false;
  }
}