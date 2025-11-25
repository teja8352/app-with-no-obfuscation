import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonButton,
  IonIcon,
  IonItem,
  IonLabel,
  IonInput,
  IonTextarea,
  IonFooter,
  ModalController,
} from '@ionic/angular/standalone';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Task } from 'src/app/services/task';

@Component({
  selector: 'app-task-modal',
  standalone: true,
  templateUrl: './task-modal.component.html',
  styleUrls: ['./task-modal.component.scss'],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonButton,
    IonIcon,
    IonItem,
    IonLabel,
    IonInput,
    IonTextarea,
    IonFooter,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskModalComponent {
  @Input() mode: 'add' | 'edit' = 'add';
  @Input() task: Task | null = null;

  form: FormGroup;

  constructor(private readonly modalCtrl: ModalController, fb: FormBuilder) {
    this.form = fb.group({
      title: ['', [Validators.required, Validators.maxLength(120)]],
      notes: [''],
    });
  }

  ngOnInit(): void {
    if (this.task) {
      this.form.patchValue({
        title: this.task.title,
        notes: this.task.notes || '',
      });
    }
  }

  get isEditMode(): boolean {
    return this.mode === 'edit';
  }

  async close(role: 'cancel' | 'backdrop' = 'cancel'): Promise<void> {
    await this.modalCtrl.dismiss(null, role);
  }

  async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { title, notes } = this.form.value;
    await this.modalCtrl.dismiss(
      {
        title: (title || '').trim(),
        notes: (notes || '').trim(),
      },
      'confirm'
    );
  }
}
