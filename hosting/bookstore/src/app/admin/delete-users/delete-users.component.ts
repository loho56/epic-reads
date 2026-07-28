import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-delete-users',
  templateUrl: './delete-users.component.html',
  styleUrls: ['./delete-users.component.css']
})
export class DeleteUsersComponent implements OnInit {
  users: any[] = [];

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.fetchUsers();
  }

  fetchUsers() {
    this.http.get<any>('https://epicreads.free.nf/php/admin/getUsers.php').subscribe(response => {
      this.users = response.users;
    });
  }

  deleteUser(userName: string): void {
    const userToDelete = { user_name: userName, action: 'delete' };

    this.http.post('https://epicreads.free.nf/php/admin/deleteUser.php', userToDelete).subscribe(
        response => {
            console.log('User deleted:', response);
            // Refresh the user list after deletion
            this.fetchUsers();
        },
        error => {
            console.error('Error deleting user:', error);
        }
    );
}
  }
