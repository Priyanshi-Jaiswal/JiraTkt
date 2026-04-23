import { Component } from '@angular/core';
import { AppService } from '../../app.service';
import { ColDef, Environment } from 'ag-grid-community';

@Component({
  selector: 'app-check-duplicates',
  templateUrl: './check-duplicates.component.html',
  styleUrl: './check-duplicates.component.scss'
})
export class CheckDuplicatesComponent {

  jiraId: string = "";
  duplicateData: any[] = [];
  paginationPageSizeSelector = [5, 10, 20, 50, 100, 200];
  colDefs: ColDef[] = [
    { field: "jiraid", headerName: "Jira ID", filter: 'agTextColumnFilter', flex: 3 },  
    { field: "summary", headerName: "Summary", filter: 'agTextColumnFilter', flex: 3 },
    { field: "description", headerName: "Description", filter: 'agTextColumnFilter', flex: 3 },
    { field: "environment", headerName: "Environments", filter: 'agTextColumnFilter', flex: 3 },
    { field: "Similarity-score", headerName: "Similarity Score", filter: 'agTextColumnFilter', flex: 3 }
  ];

  constructor(private appService: AppService) { }

  onCheck() {
    this.appService.checkDuplicates(this.jiraId).subscribe({
      next: (res: any) => {
        this.duplicateData = res.message;
        console.log(this.duplicateData)
      },
      error: (err) => {
        window.alert(err);
      }
    })
  }
}
