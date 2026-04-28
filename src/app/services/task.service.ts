import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Task } from '../models/task';

@Injectable({
  providedIn: 'root'
})
export class TaskService {

  private apiUrl = 'https://jsonplaceholder.typicode.com/todos';

  private tasksSubject = new BehaviorSubject<Task[]>([]);
  tasks$ = this.tasksSubject.asObservable();

  constructor(private http: HttpClient) {}

  // Fetch from API
  fetchTasks(): Observable<Task[]> {
    return this.http.get<Task[]>(this.apiUrl).pipe(
      tap(tasks => {
        // this.tasksSubject.next(tasks);
        this.tasksSubject.next(tasks.slice(0, 10));
      })
    );
  }

  // ADD
  addTask(task: Task) {
    const current = this.tasksSubject.getValue();

    const newTask: Task = {
      id: Date.now(),
      title: task.title,
      completed: task.completed
    };

    this.tasksSubject.next([newTask, ...current]);
  }

  // UPDATE
  updateTask(updated: Task) {
    const updatedList = this.tasksSubject.getValue().map(task =>
      task.id === updated.id ? { ...task, ...updated } : task
    );

    this.tasksSubject.next(updatedList);
  }

  // DELETE
  deleteTask(id: number) {
    const filtered = this.tasksSubject.getValue().filter(task => task.id !== id);
    this.tasksSubject.next(filtered);
  }
}