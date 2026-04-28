
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { TaskService } from '../../services/task.service';
import { Task } from '../../models/task';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { CommonModule } from '@angular/common';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-task-list',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatTableModule,
    MatButtonModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule
  ],
  templateUrl: './task-list.component.html',
  styleUrls: ['./task-list.component.css']
})

export class TaskListComponent implements OnInit {

  private searchSubject = new Subject<string>();
  loading = false;
  taskForm!: FormGroup;
  filterForm!: FormGroup;

  tasks: Task[] = [];
  filteredTasks: Task[] = [];

  isEditMode = false;
  editId!: number;

   // helper
  get f() {
    return this.taskForm.controls;
  }

  constructor(
    private fb: FormBuilder,
    private taskService: TaskService
  ) {}

  ngOnInit() {
  this.initTaskForm();
  this.initFilterForm();
  this.loading = true;


  // API call
  this.taskService.fetchTasks().subscribe({
    next: () => {
      this.loading = false;
    },
    error: () => {
      this.loading = false;
    }
  });
  // state subscription
  this.taskService.tasks$.subscribe(data => {
    this.tasks = data;
    this.applyFilters();
  });

  //Debounced search
  this.searchSubject.pipe(
    debounceTime(300),
    distinctUntilChanged()
  ).subscribe(() => {
    this.applyFilters();
  });

  //search field only (debounced)
  this.filterForm.get('search')?.valueChanges.subscribe(value => {
    this.searchSubject.next(value);
  });

  //status filter (instant)
  this.filterForm.get('status')?.valueChanges.subscribe(() => {
    this.applyFilters();
  });
}

  // FORMS

  initTaskForm() {
    this.taskForm = this.fb.group({
      title: ['', Validators.required],
      status: ['pending']
    });
  }

  initFilterForm() {
    this.filterForm = this.fb.group({
      search: [''],
      status: ['all']
    });
  }

  // ADD / UPDATE

  onSubmit() {
    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      return;
    }

    const { title, status } = this.taskForm.value;
    const completed = status === 'completed';

    if (this.isEditMode) {
      this.taskService.updateTask({
        id: this.editId,
        title,
        completed
      });
    } else {
      this.taskService.addTask({
        id: 0,
        title,
        completed
      });
    }

    this.resetForm();
  }

  // EDIT

  editTask(task: Task) {
    this.isEditMode = true;
    this.editId = task.id;

    this.taskForm.patchValue({
      title: task.title,
      status: task.completed ? 'completed' : 'pending'
    });
  }

  // DELETE

  deleteTask(id: number) {
    this.taskService.deleteTask(id);
  }

  // RESET

  cancelEdit() {
    this.resetForm();
  }

  resetForm() {
    this.taskForm.reset({
      title: '',
      status: 'pending'
    });

    this.isEditMode = false;
  }

  // FILTER

  applyFilters() {
    const { search, status } = this.filterForm.value;
  
    const searchText = (search || '').toLowerCase();
  
    this.filteredTasks = this.tasks.filter(task => {
  
      const matchesSearch =
        task.title.toLowerCase().includes(searchText);
  
      const matchesStatus =
        status === 'all' ||
        (status === 'completed' && task.completed) ||
        (status === 'pending' && !task.completed);
  
      return matchesSearch && matchesStatus;
    });
  }

 
}