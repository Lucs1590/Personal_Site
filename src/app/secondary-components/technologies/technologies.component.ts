import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';

declare let particlesJS: any;

@Component({
  selector: 'app-technologies',
  templateUrl: './technologies.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./technologies.component.css']
})
export class TechnologiesComponent implements OnInit {

  constructor() { }

  ngOnInit(): void {
    particlesJS.load('particles-js', '../assets/particlesjs-config.json');
  }

}
