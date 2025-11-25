import { CommonModule, NgFor, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  AlertController,
  IonBadge,
  IonButton,
  IonButtons,
  IonCheckbox,
  IonChip,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonItem,
  IonItemDivider,
  IonLabel,
  IonList,
  IonNote,
  IonText,
  IonTitle,
  IonToolbar,
  ModalController,
  Platform,
} from '@ionic/angular/standalone';
import { map, Observable } from 'rxjs';
import { Task, TaskService } from 'src/app/services/task';
import { TaskModalComponent } from '../../components/task-modal/task-modal.component';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: true,
  imports: [
    IonNote,
    IonButtons,
    CommonModule,
    NgIf,
    NgFor,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    IonIcon,
    IonList,
    IonItem,
    IonLabel,
    IonCheckbox,
    IonItemDivider,
    IonText,
    IonFab,
    IonFabButton,
    IonBadge,
    IonChip,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
  tasks$: Observable<Task[]> = this.taskService.tasks$;

  stats$ = this.taskService.tasks$.pipe(
    map((tasks) => {
      const total = tasks.length;
      const completed = tasks.filter((t) => t.completed).length;
      const pending = total - completed;
      return { total, completed, pending };
    })
  );

  constructor(
    private readonly taskService: TaskService,
    private readonly modalCtrl: ModalController,
    private readonly alertCtrl: AlertController,
    private readonly platform: Platform
  ) {}

  trackByTaskId(index: number, task: Task): string {
    return task.id;
  }

  async openAddModal(): Promise<void> {
    const modal = await this.modalCtrl.create({
      component: TaskModalComponent,
      componentProps: {
        mode: 'add',
        task: null,
      },
      cssClass: 'task-modal',
      breakpoints: [0, 0.6, 0.9],
      initialBreakpoint: this.platform.is('mobile') ? 0.9 : 0.6,
    });

    await modal.present();

    const { data, role } = await modal.onDidDismiss<{
      title: string;
      notes: string;
    }>();

    if (role === 'confirm' && data?.title) {
      this.taskService.createTask({
        title: data.title,
        notes: data.notes,
      });
    }
  }

  async openEditModal(task: Task): Promise<void> {
    const modal = await this.modalCtrl.create({
      component: TaskModalComponent,
      componentProps: {
        mode: 'edit',
        task,
      },
      cssClass: 'task-modal',
      breakpoints: [0, 0.6, 0.9],
      initialBreakpoint: this.platform.is('mobile') ? 0.9 : 0.6,
    });

    await modal.present();

    const { data, role } = await modal.onDidDismiss<{
      title: string;
      notes: string;
    }>();

    if (role === 'confirm' && data?.title) {
      this.taskService.updateTask(task.id, {
        title: data.title,
        notes: data.notes,
      });
    }
  }

  toggleCompleted(task: Task): void {
    this.taskService.toggleCompleted(task.id);
  }

  async deleteTask(task: Task) {
    const alert = await this.alertCtrl.create({
      cssClass: 'task-modal',
      header: 'Delete Task',
      subHeader: 'Do you want to delete that task?',
      message: 'Once a task is deleted, it cannot be recovered.',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
        },
        {
          text: 'Delete',
          role: 'confirm',
          handler: () => {
            this.taskService.deleteTask(task.id);
          },
        },
      ],
    });

    await alert.present();
  }

  clearCompleted(): void {
    this.taskService.clearCompleted();
  }
}
