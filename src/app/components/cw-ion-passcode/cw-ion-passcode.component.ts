import {
  AfterViewInit,
  Component,
  EventEmitter,
  HostBinding,
  Input,
  Output,
  ViewChild,
} from '@angular/core';
import { IonInputOtp } from '@ionic/angular/standalone';

@Component({
  selector: 'app-cw-ion-passcode',
  templateUrl: './cw-ion-passcode.component.html',
  styleUrls: ['./cw-ion-passcode.component.scss'],
  standalone: true,
  imports: [IonInputOtp],
})
export class CwIonPasscodeComponent implements AfterViewInit {
  @Input() length: string = '';
  @Input() shape: string = '';
  @Input() fill: string = '';
  @Input() separators: string = '';
  @Input() pattern: string = '';
  @Input() inputmode: string = '';
  @Input() invalid = false;

  @Output() onPasscodeValueChangeEventEmitter = new EventEmitter<CustomEvent>();
  @Output() onBlurEventEmitter = new EventEmitter<CustomEvent>();
  @Output() onFocusEventEmitter = new EventEmitter<CustomEvent>();
  @Output() onCompleteEventEmitter = new EventEmitter<CustomEvent>();

  @ViewChild(IonInputOtp, { static: false }) private otpInput!: IonInputOtp;

  @HostBinding('class.invalid') get isInvalid(): boolean {
    return this.invalid;
  }

  passcode: string = '';
  disabledPasscode: boolean = true;

  async ngAfterViewInit(): Promise<void> {
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      this.disabledPasscode = false;
      const element: any =
        document.getElementsByClassName('input-otp-group')[0];
      element.style.justifyContent = 'space-between';
      element.style.width = '100%';
    } catch {}
  }

  onBlurPasscode(event: CustomEvent) {
    this.onBlurEventEmitter.emit(event);
  }

  onFocusPasscode(event: CustomEvent) {
    this.onFocusEventEmitter.emit(event);
  }

  onCompletePasscode(event: CustomEvent) {
    this.onCompleteEventEmitter.emit(event);
  }

  onPasscodeChange(event: CustomEvent) {
    this.passcode = event?.detail?.value ? event?.detail?.value : '';
    this.onPasscodeValueChangeEventEmitter.emit(event);
  }

  setPasscode(val: string) {
    this.passcode = val;
    if (this.otpInput) {
      this.otpInput.value = '';
    }
    this.onPasscodeValueChangeEventEmitter.emit(
      new CustomEvent('passcodeChange', { detail: { value: '' } })
    );
  }
}
