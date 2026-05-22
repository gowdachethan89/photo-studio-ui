import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-create-user',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './create-user.component.html'
})
export class CreateUserComponent {

  user = {
    username: '',
    password: '',
    role: 'CUSTOMER'
  };

  constructor(private http: HttpClient) {}

  createUser() {
    if (!this.user.username || !this.user.password) {
      alert('Please fill all fields');
      return;
    }

    this.http.post('https://studio-backend-gq47.onrender.com/auth/register', this.user)
      .subscribe({
        next: () => {
          alert('User created successfully');
          this.user = { username: '', password: '', role: 'CUSTOMER' };
        },
        error: (err) => {
          console.error(err);
          alert('Failed to create user');
        }
      });
  }
}