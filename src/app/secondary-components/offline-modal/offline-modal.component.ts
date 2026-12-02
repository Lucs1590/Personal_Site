import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TranslateDirective } from '@ngx-translate/core';

@Component({
    selector: 'app-offline-modal',
    templateUrl: './offline-modal.component.html',
    styleUrl: './offline-modal.component.css',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [TranslateDirective]
})
export class OfflineModalComponent {

}
