import { Component, computed, inject, signal } from '@angular/core';
import { ITaskList, TaskServices } from '../../Services/task-services';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-task-list',
  imports: [RouterLink,CommonModule],
  templateUrl: './task-list.html',
  styleUrl: './task-list.css',
})
export class TaskList {
  private tasklistservice = inject(TaskServices);
  UserID = signal<string|null>(localStorage.getItem('username'));

  roles = signal<string|null>(localStorage.getItem('role'));
   readonly IsAdmin = computed(() => this.roles() === 'Admin');
    Message = signal('');
 SearchBy = signal('');

  Lists = signal<ITaskList[]>([]);
 currentPage = signal(1);
  itemsPerPage = 10;

  totalPages = computed(() =>
    Math.ceil(this.Lists().length / this.itemsPerPage)
  );

  paginatedItems = computed<ITaskList[]>(() => {
    const start = (this.currentPage() - 1) * this.itemsPerPage;
    return this.Lists().slice(start, start + this.itemsPerPage);
  });

  changePage(page: number) {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }

ngOnInit(): void {
    console.log(this.IsAdmin());

    if (this.IsAdmin()) {
      this.LoadList();
    } else {
      this.LoadListById(this.UserID());
    }
  }
  LoadListById(Username:string | null){
    this.tasklistservice.GetByIDTask(Username).subscribe({
      next : (res : ITaskList[]) => {
        this.Lists.set(res);
      },
       error : (err) =>{
       this.handleHttpError(err, 'Failed to load your tasks.');
      }
    })
  }

    LoadList(){
    this.tasklistservice.GetAllTask().subscribe({
      next : (res : ITaskList[]) => {
        this.Lists.set(res);
      },
      error : (err) =>{
        this.handleHttpError(err, 'Failed to load all tasks.');
      }
    })
  }

 OnDelete(ID: number): void {
  this.tasklistservice.DeleteTaskId(ID).subscribe({
    next: (res: any) => {
      // 1. Extract the message string from TaskResponseDTO
      this.Message.set(res?.message || 'Task deleted successfully.');

      // 2. Remove the deleted task from the table immediately
      this.Lists.update(tasks => tasks.filter(t => t.id !== ID));
    },
    error: (err) => {
      this.handleHttpError(err, 'Failed to delete task.');
    }
  });
}


  OnSerch(Username:string){
    this.tasklistservice.GetTaskEdit(Username).subscribe({
      next : (res : ITaskList[]) => {
        this.Lists.set(res);
      },
       error : (err) =>{
       this.handleHttpError(err, 'Search failed. Please try again.');
      }
    })
  }

  Reset(){
    this.Message.set('');
    this.LoadList();
  }

   private handleHttpError(err: HttpErrorResponse, fallback: string): void {
    if (err.status === 401) return; // Handled by authInterceptor

    if (err.status === 0) {
      this.Message.set('Cannot connect to the server. Please check your connection.');
    } else if (err.status === 403) {
      this.Message.set('You do not have permission to access these tasks.');
    } else if (err.status === 404) {
      this.Lists.set([]);
      this.Message.set(err.error?.message || 'No tasks found.');
    } else if (err.status >= 500) {
      this.Message.set('Server error. Please try again later.');
    } else {
      this.Message.set(err.error?.message || fallback);
    }

    console.error('TaskList HTTP Error:', err);
  }

}
