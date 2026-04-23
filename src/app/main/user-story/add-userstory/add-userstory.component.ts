import { Component, Inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { AppService } from '../../../app.service';

@Component({
  selector: 'app-add-userstory',
  templateUrl: './add-userstory.component.html',
  styleUrls: ['./add-userstory.component.scss']
})
export class AddUserstoryComponent implements OnInit {
  
  constructor(public dialogRef: MatDialogRef<AddUserstoryComponent>, @Inject(MAT_DIALOG_DATA) public data: any, private appService: AppService) { }

  userStoryForm!: FormGroup;
  selectedValue!: number;
  selectedProject: any;
  projects: any;
  userStories: any;

  ngOnInit(): void {    
    this.getProjectData();
    this.userStoryForm = new FormGroup({
      "project": new FormControl("", Validators.required),
      "userstory": new FormControl("", Validators.required)
    });
  }

  getProjectData() {
    this.appService.getProjectData().subscribe((result: any) => {
      this.projects = result["response"];
    })
  }

  onProjectChange(event: any) {
    this.selectedProject = event.value; 
  }

  onSubmit() {
    this.dialogRef.close(this.userStoryForm.value);
  }

  onClose() {
    this.dialogRef.close();
  }
}
