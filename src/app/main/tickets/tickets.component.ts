import { Component, OnInit } from '@angular/core';
import { AppService, JiraTicketListItem } from '../../app.service';
import { MatDialog } from '@angular/material/dialog';
import { Router, ActivatedRoute } from '@angular/router';
import jsPDF from 'jspdf';
import { ColDef, RowSelectedEvent } from 'ag-grid-community';
import * as XLSX from 'xlsx';

@Component({
  selector: 'app-tickets',
  templateUrl: './tickets.component.html',
  styleUrl: './tickets.component.scss'
})
export class TicketsComponent implements OnInit {
  selectedRow: JiraTicketListItem[] = [];;
  projectData: JiraTicketListItem[] = [];;
  currentProject: string = 'i123';
  rowSelection: "multiple" | "multiple" = "multiple";
  colDefs: ColDef[] = [
    { field: "select", headerName: "Select", checkboxSelection: true, flex: 1 },
    { field: "jiraid", headerName: "Jira ID", filter: 'agTextColumnFilter', flex: 1 },  
    { field: "summary", headerName: "Summary", filter: 'agTextColumnFilter', flex: 4 },
    { field: "ai_status", headerName: "AI_Status", filter: 'agTextColumnFilter', flex: 1 },
    { field: "rejection_category", headerName: "Rejection Category", filter: 'agTextColumnFilter', flex: 2 },
    { field: "updated_ts", headerName: "Updated TS", filter: 'agTextColumnFilter', flex: 2 }
  ];
  paginationPageSizeSelector = [5, 10, 20, 50, 100, 200];

  constructor(private appService: AppService, private dialog: MatDialog, private router: Router, private route: ActivatedRoute) { }

  ngOnInit() {
    this.getAllJiraTickets();
  }


  getAllJiraTickets() {
    const user = this.appService.getUser();
    if (!user) {
      alert('User not logged in. Cannot fetch Jira tickets.');
      return;
    }
    const projectId = this.currentProject;

    this.appService.getAllJiraTickets(projectId, user).subscribe(
      (result: JiraTicketListItem[]) => {
        this.projectData = result;
        console.log('Jira Tickets loaded:', this.projectData);
      },
      error => {
        console.error('Error fetching all Jira tickets:', error);
        alert('Failed to load Jira tickets. Error: ' + (error.error?.message || error.message));
        this.projectData = []; // Clear data on error
      }
    );
  }


  onRowSelected(event: RowSelectedEvent) {
    if (event.node.isSelected()) {
      this.selectedRow = event.api.getSelectedNodes().map(node => node.data);
    } else {
      this.selectedRow = event.api.getSelectedNodes().map(node => node.data);
    }
    console.log('Selected Rows:', this.selectedRow);
  }

  onLoad() {
    if (this.selectedRow && this.selectedRow.length > 0) {
      const firstSelectedTicket = this.selectedRow[0]; // Get the first selected ticket
      const jiraId = firstSelectedTicket.jiraid; // Get its Jira ID

      // Navigate to the ticket-analysis route with the Jira ID as a parameter
      this.router.navigate(['/ticketAnalysis', jiraId]);
      console.log('Navigating to /ticket-analysis with Jira ID:', jiraId);
    } else {
      console.warn('Please select a Jira ticket to load.');
      // Optionally, show a more prominent user message here (e.g., using a Material Snackbar)
    }
  }

  refresh() {
    console.log('Refreshing Jira tickets...');
    this.selectedRow = []; // Clear selected rows
    this.getAllJiraTickets(); // Re-fetch all data
  }
}
