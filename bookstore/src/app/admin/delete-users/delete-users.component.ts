import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';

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
    this.http.get<any>('http://localhost/project/admin/getUsers.php').subscribe(response => {
      this.users = response.users;
    });
  }

  deleteUser(userName: string) {
    const userToDelete = { user_name: userName };
    
    this.http.delete('http://localhost/project/admin/deleteUser.php', {
      body: userToDelete
    }).subscribe(response => {
      console.log(response);
      this.fetchUsers();
    });
  }
  }
