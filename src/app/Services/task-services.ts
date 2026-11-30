import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable } from 'rxjs';


export interface ITaskList {
  id: number;
  title: string;
  description: string;
  isCompleted: string;
  priority: string;
  remark: string;
  createdDate: string;
  dueDate: string | null;
  Username: string | null;
}


@Injectable({
  providedIn: 'root',
})
export class TaskServices {

  private http = inject(HttpClient);
  private readonly apiURL = 'https://task-api-b8habzcxeeeuhyh7.westus3-01.azurewebsites.net/api/Tasks';
  // private readonly apiURL = 'https://localhost:7241/api/Tasks';

  gettoken():string|null{
    return localStorage.getItem('token');
  }
  //private token = signal<string | null>(localStorage.getItem('token'));


GetAllTask(): Observable<ITaskList[]> {
  return this.http.get<ITaskList[]>(this.apiURL);
}

GetByIDTask(Username: string | null): Observable<ITaskList[]> {
  return this.http.get<ITaskList[]>(`${this.apiURL}/${Username}`);
}

DeleteTaskId(Id: number): Observable<any> {
  return this.http.delete(`${this.apiURL}/${Id}`);
}


addTask(task: ITaskList): Observable<any> {
  return this.http.post<any>(`${this.apiURL}/AddTask`, task);
}


UpdateTask(task: ITaskList): Observable<any> {
  return this.http.put<any>(`${this.apiURL}/EditTask`, task);
}

GetTaskEdit(Userid : string|null): Observable<ITaskList[]> {
  return this.http.get<ITaskList[]>(`${this.apiURL}/Getbyedit/${Userid}`);
}


}