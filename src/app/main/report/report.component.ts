import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { ColDef, RowSelectedEvent } from 'ag-grid-community';
import { AppService } from '../../app.service';
import { MatDateRangePicker } from '@angular/material/datepicker';
import { MatDateRangeInput } from '@angular/material/datepicker';

@Component({
  selector: 'app-report',
  templateUrl: './report.component.html',
  styleUrls: ['./report.component.scss'],
  //changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReportComponent implements OnInit {
  projectData: any;
  selectedRow: any;
  isDisable = true;
  selectedProject: any;
  projects: any;
  startDate: any;
  endDate: any;
  paginationPageSizeSelector = [5, 10, 20, 50, 100, 200];
  selectedStatus: any;
  reportData: any[] = [];
  status = ["ALL", "Not Executed", "Passed", "Failed"];


  colDefs: ColDef[] = [    
    { field: "jiraid", headerName: "Jira ID", filter: 'agTextColumnFilter', flex: 1 },
    { field: "summary", headerName: "Summary", filter: 'agTextColumnFilter', flex: 4 },
    { field: "ai_status", headerName: "AI Status", filter: 'agTextColumnFilter', flex: 1 },
    { field: "rejection_category", headerName: "Rejection Category", filter: 'agTextColumnFilter', flex: 1 },
    { field: "updated_ts", headerName: "Update TS", filter: 'agTextColumnFilter', flex: 1 }
  ];
  piechart_ai_status: any = {
    animationEnabled: true,
    title: {
      text: "AI STATUS",
      fontFamily: "Arial", // Change the font family
      fontWeight: "normal",  // Change the font weight (e.g., "normal", "bold", "lighter")
      fontSize: 24,// Change the font size in pixels
      fontColor: "#333333",
      horizontalAlign: "left"
    },
    data: [{
      type: "doughnut",
      yValueFormatString: "#,###.##",
      indexLabel: "{name}",
      dataPoints: []
    }]
  }

  piechart_reject_cat: any = {
    animationEnabled: true,
    title: {
      text: "REJECTION CATEGORY",
      fontFamily: "Arial", // Change the font family
      fontWeight: "normal",  // Change the font weight (e.g., "normal", "bold", "lighter")
      fontSize: 24,// Change the font size in pixels
      fontColor: "#333333",
      horizontalAlign: "left"
    },
    data: [{
      type: "doughnut",
      yValueFormatString: "#,###.##",
      indexLabel: "{name}",
      dataPoints: []
    }]
  }

  constructor(private appService: AppService, private cdr: ChangeDetectorRef) { }

  ngOnInit() {
    //this.getProjectData();
    //this.getPieData_aistatus();
    //this.getPieData_rejectcat();
  }

  getProjectData() {
    this.appService.getProjectData().subscribe((result: any) => {
      this.projects = result["response"];
    });
  }

  onRowSelected(event: RowSelectedEvent) {
    this.selectedRow = event.node.data;
  }

  onProjectChange(event: any) {
    this.selectedProject = event.value;
  }

  onStatusChange(event: any) {
    this.selectedStatus = event.value;
  }

  generate() {

    const localStartDate = new Date(this.startDate);
    const localEndDate = new Date(this.endDate);
    const obj = {
      "project": this.selectedProject,
      "status": this.selectedStatus,
      "startDate": localStartDate.toISOString(),
      "endDate": localEndDate.toISOString()
    };
    this.appService.report().subscribe((result: any) => {
      const reportData = result['message'];
      this.reportData = reportData;
      this.cdr.detectChanges();
      this.getPieData_aistatus();
      this.getPieData_rejectcat();
    });
  }

  getPieData_aistatus() {
    this.appService.getReportPieData().subscribe((res: any) => {
      this.piechart_ai_status = {
        animationEnabled: true,
        title: {
          text: "AI STATUS",
	  fontFamily: "Arial", // Change the font family
	  fontWeight: "normal",  // Change the font weight (e.g., "normal", "bold", "lighter")
	  fontSize: 24,// Change the font size in pixels
	  fontColor: "#333333",
	  horizontalAlign: "left"
        },
        data: [{
          type: "doughnut",
          yValueFormatString: "#,###.##",
          indexLabel: "{name}",
          dataPoints: []
        }]
      }
      const allExecutionStatus = res['message']['ai_status'];
      const statuses = [
        { y: allExecutionStatus["notdone"], name: "Not Done", color: "#e30000" },
        { y: allExecutionStatus["accept"], name: "Accept", color: "#00ca4d" },
        { y: allExecutionStatus["decline"], name: "Decline", color: "#389cff" }
      ];
      const filteredStatuses = statuses.filter(status => status.y > 0);

      this.piechart_ai_status.data[0].dataPoints = filteredStatuses;
    });
  }

  getPieData_rejectcat() {
       this.appService.getReportPieData().subscribe((res: any) => {
           this.piechart_reject_cat = {
                animationEnabled: true,
                title: {
                      text: "REJECTION CATEGORY",
		      fontFamily: "Arial", // Change the font family
		      fontWeight: "normal",  // Change the font weight (e.g., "normal", "bold", "lighter")
		      fontSize: 24,        // Change the font size in pixels
		      fontColor: "#333333",
		      horizontalAlign: "left"
                },
                data: [{
                    type: "doughnut",
                    yValueFormatString: "#,###.##",
                    indexLabel: "{name}",
                    dataPoints: []
                }]
           }
           const allExecutionStatus = res['message']['reject_category'];
           const statuses = [
               { y: allExecutionStatus["na"], name: "NA", color: "#e30000" },
               { y: allExecutionStatus["other"], name: "Others", color: "#00ca4d" },
               { y: allExecutionStatus["incomplete"], name: "Information Incomplete", color: "#389cff" }
           ];
           const filteredStatuses = statuses.filter(status => status.y > 0);
           this.piechart_reject_cat.data[0].dataPoints = filteredStatuses;
           });
  }

}
