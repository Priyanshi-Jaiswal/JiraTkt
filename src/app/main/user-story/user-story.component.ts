import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AppService } from '../../app.service';
import { NavigationEnd } from '@angular/router';
import jsPDF from 'jspdf';
import { MatDialog } from '@angular/material/dialog';
import { AddUserstoryComponent } from './add-userstory/add-userstory.component';
import { ColDef, RowSelectedEvent } from 'ag-grid-community';
import * as XLSX from 'xlsx';

@Component({
  selector: 'app-user-story',
  templateUrl: './user-story.component.html',
  styleUrls: ['./user-story.component.scss']
})

export class UserStoryComponent implements OnInit {
  selectedRow: any;
  userStories: any;
  userStoryData: any;
  projects: any;
  selectedProject: any;
  searchUserStory: any;
  path: any;
  userStoryDetails: any;
  disable: any;
  excelData: any;
  isReloadNeed = false;
  rowSelection: "multiple" | "multiple" = "multiple";
  colDefs: ColDef[] = [
    { field: "select", headerName: "Select", checkboxSelection: true, flex: 1 },
    { field: "projectname", headerName: "Project Name", filter: 'agTextColumnFilter', flex: 2 },
    { field: "jiraid", headerName: "JIRA ID", filter: 'agTextColumnFilter', flex: 1 },
    { field: "title", headerName: "Userstory", filter: 'agTextColumnFilter', flex: 8, editable: true },
    { field: "testcasecount", headerName: "Testcase Count", filter: 'agTextColumnFilter', flex: 2 }
  ];
  paginationPageSizeSelector = [5, 10, 20, 50, 100, 200];

  constructor(private appService: AppService, private router: Router, private route: ActivatedRoute, private dialog: MatDialog) { }

  ngOnInit() {
    this.getProjectData();
    this.route.queryParams.subscribe(params => {
      this.path = params['path'];
    });
    if (this.path) {
      this.isReloadNeed = true;
      this.getUserStoryForProject(this.path);
    } else {
      this.isReloadNeed = false;
      this.getUserStory();
    }

    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        if (event.urlAfterRedirects.endsWith('/userStory') && this.isReloadNeed) {
          this.isReloadNeed = false;
          this.ngOnInit();
        }
      }
    });
  }

  getUserStoryForProject(project: any) {
    this.appService.getUserStoryForProject(project).subscribe((result: any) => {
      this.userStories = result["response"];
    });
  }

  getUserStory() {
    this.appService.getUserStory().subscribe((result: any) => {
      this.userStories = result["response"];
    });
  }

  onRowSelected(event: RowSelectedEvent) {
    const selectedNodes = event.api.getSelectedNodes();
    this.selectedRow = selectedNodes.map(node => node.data);
  }

  onLoadClick() {
    if (this.selectedRow.length == 1) {
      const selectedRow = this.selectedRow[0];
      this.appService.loadUserStory(selectedRow._id).subscribe(result => {
        this.userStoryData = result;
        if (this.userStoryData['response'].length == 0) {
          const obj = {
            "userstory_id": selectedRow._id,
            "userstory": selectedRow.title,
            "project": selectedRow.project,
            "jiraid": selectedRow.jiraid,
            "isData": false
          }
          this.openTestCaseManagement(obj);
        } else {
          const obj = {
            "userstory_id": selectedRow._id,
            "userstory": selectedRow.title,
            "data": this.userStoryData,
            "project": selectedRow.project,
            "jiraid": selectedRow.jiraid,
            "isData": true
          }
          this.openTestCaseManagement(obj);
        }
      })
    } else if (this.selectedRow.length > 1) {
      alert("Please select a single project to load")
    } else {
      alert("Please select a project to load")
    }
  }

  getProjectData() {
    this.appService.getProjectData().subscribe((result: any) => {
      this.projects = result["response"];
    })
  }

  openTestCaseManagement(data: any) {
    this.appService.userStoryDataShowEvent(data);
    const path = "fromUserStory";
    this.router.navigate(['/testCaseManagement'], { queryParams: { path } });
  }

  onDelete() {
    if (this.selectedRow) {
      this.selectedRow.forEach((element: any) => {
        this.appService.deleteUserStory(element._id).subscribe(result => {
          this.getUserStory();
        })
      });
    } else {
      alert("Please select a project to delete")
    }
  }

  onCreate() {
    const dialogRef = this.dialog.open(AddUserstoryComponent, {
      data: false
    })
    dialogRef.afterClosed().subscribe(res => {
      const obj = {
        "title": res.userstory,
        "project": res.project._id,
        "jirauserstory": res.jiraUserStory
      }
      this.appService.createUserStory(obj).subscribe(result => {
        this.getUserStory();
      })
    })
  }

  onNavigateFromSideMenu() {
    if (!this.route.snapshot.queryParams['path']) {
      this.userStories = null;
      this.userStories = [];
      this.ngOnInit();
    }
  }

  downloadPDF() {
    if (this.selectedRow && this.selectedRow.length > 0) {
      const doc = new jsPDF();
      const title = `Userstories`;
      doc.setFontSize(10);
      let y = 25;

      // Create an array of promises for all the user story details requests
      const requests = this.selectedRow.map((element: any) => {
        return this.appService.loadUserStory(element._id).toPromise().then((result: any) => {
          const userStoryDetails = result["response"];
          userStoryDetails.forEach((ele: any) => {
            const formattedData = this.formatJsonData(ele, element.title, element.projectname);
            formattedData.forEach(line => {
              if (y > 280) {
                doc.addPage();
                y = 10;
              }
              doc.text(line, 15, y, { maxWidth: 180 });
              y += 8;
            });
          });
        });
      });

      // Wait for all requests to complete
      Promise.all(requests).then(() => {
        doc.save(`${title}.pdf`);
      }).catch(error => {
        console.error('Error generating PDF:', error);
        alert('There was an error generating the PDF.');
      });

    } else {
      alert('Please select at least one user story to download as PDF');
    }
  }

  formatJsonData(data: any, userstory: any, project: any): string[] {
    const formatted: string[] = [];
    formatted.push(`User Story: ${userstory}`);
    formatted.push(`Project Name: ${project}`);
    formatted.push(`Test Cases:`);
    formatted.push(`    TC JIRA: ${data.tc_jira}`);
    formatted.push(`    Testcase:`);
    const testcases = data.testcase.split("\n")
    testcases.forEach((tc: any) => {
      formatted.push(`    ${tc}`);
    });

    formatted.push(`Test Scripts:`);
    formatted.push(`    TS JIRA: ${data.ts_jira}`);
    formatted.push(`    Language: ${data.language}`);
    formatted.push(`    Testscript:`);
    const testscripts = data.testscript.split("\n")
    testscripts.forEach((ts: any) => {
      formatted.push(`    ${ts}`);
    });

    formatted.push(`\n\n\n\n---------------------------\n\n\n\n`);
    return formatted;
  }

  exportToExcel() {
    if (this.selectedRow && this.selectedRow.length > 0) {
      const obj = {
        "userstories": this.selectedRow
      }
      this.appService.getMultipleUserstory(obj).subscribe((result: any) => {
        console.log('Result:', result);
        console.log('Is Array:', Array.isArray(result['response']));

        this.excelData = result['response'];
        const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(this.excelData);
        const wb: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'User Stories');

        // Export to file
        XLSX.writeFile(wb, 'user_stories.xlsx');
      })

    } else {
      alert('No user stories available to export');
    }
  }
}
