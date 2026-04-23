import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { AppService, JiraTicketDetails, JiraAnalysisResponse } from '../../app.service';

@Component({
  selector: 'app-ticket-analysis',
  templateUrl: './ticket-analysis.component.html',
  styleUrl: './ticket-analysis.component.scss'
})
export class TicketAnalysisComponent implements OnInit {
  onLoadNewTicketFromSimilar() {
    throw new Error('Method not implemented.');
  }
  setActiveTab(arg0: string) {
    throw new Error('Method not implemented.');
  }
  jiraId: string | null = null;
  ticketDetails: JiraTicketDetails | null = null;
  selectedProject: string = 'i123';
  jiraIdInput: string = '';
  aiAnalysisResult: JiraAnalysisResponse | null = null;
  analysisStatus: string = '';
  aiAnalysisText: string = '';
  activeTab: any;
  ai_status: string = '';
  ai_analysis: string = '';
  reject_Category: string = '';
  buttonsDisabled: boolean = true;

  constructor(private router: Router, private route: ActivatedRoute, private appService: AppService) { }

  ngOnInit(): void {

    this.route.paramMap.subscribe(params => {
      const jiraIdFromRoute = params.get('jiraid');
      if (jiraIdFromRoute) {
        this.jiraIdInput = jiraIdFromRoute;
        this.onLoadJira();
      }
    });
    (document.getElementById('reject-category') as HTMLSelectElement).value = 'NA';
  }




  onLoadJira(fromRoute: boolean = false): void {
    const jiraId = this.jiraIdInput.trim();
    const project = this.selectedProject;
    const user = this.appService.getUser();

    if (!jiraId) {
      alert('Please enter a Jira ID.');
      return;
    }
    if (!project) {
      alert('Please select a Project.');
      return;
    }
    if (!user) {
      alert('User not logged in. Cannot fetch Jira details.');
      return;
    }

    console.log('Attempting to load Jira with ID:', jiraId, 'Project:', project, 'User:', user);
    this.clearDisplayFields();

    this.appService.getJiraTicketDetails(project, jiraId, user).subscribe(
      (data: JiraTicketDetails) => {
        const receivedDataArray = data as unknown as JiraTicketDetails[]; // Cast to array type
        if (receivedDataArray && receivedDataArray.length > 0) {
          this.ticketDetails = receivedDataArray[0];
          this.appService.ticketDetailEvent(this.ticketDetails) // Get the first object from the array
        } else {
          console.warn('Received empty array or no data for Jira ticket:', jiraId);
          alert('Jira details could not be loaded. Data received was empty.');
          this.clearTicketDetailsFields();
          return;
        }


        console.log('Received ticket details:', this.ticketDetails);

        (document.getElementById('summary') as HTMLTextAreaElement).value = this.ticketDetails.summary || '';
        console.log('Summary value assigned:', this.ticketDetails.summary);

        (document.getElementById('description') as HTMLTextAreaElement).value = this.ticketDetails.description || '';
        console.log('Description value assigned:', this.ticketDetails.description);

        (document.getElementById('environment') as HTMLTextAreaElement).value = this.ticketDetails.environment || '';
        console.log('Environment value assigned:', this.ticketDetails.environment);

        (document.getElementById('attachment') as HTMLInputElement).value = this.ticketDetails.attachments || '';
        console.log('Attachments value assigned:', this.ticketDetails.attachments);

        (document.getElementById('analysis-status') as HTMLInputElement).value = this.ticketDetails.ai_status || '';
        console.log('Analysis Status value assigned:', this.ticketDetails.ai_status);

        (document.getElementById('ai-analysis-output') as HTMLDivElement).innerHTML = this.ticketDetails.ai_analysis || '';
        console.log('AI Analysis value assigned:', this.ticketDetails.ai_analysis);

        if (this.ticketDetails.rejection_category) {
          const selectElement = (document.getElementById('reject-category') as HTMLSelectElement);
          const dbCategory = this.ticketDetails.rejection_category;
          if (Array.from(selectElement.options).some(option => option.value === dbCategory)) {
            selectElement.value = dbCategory;
          } else {
            selectElement.value = 'NA';
          }
        } else {
          (document.getElementById('reject-category') as HTMLSelectElement).value = 'NA';
        }

        // alert('Jira details loaded successfully!');

        this.analysisStatus = 'Loaded Successfully';
        (document.getElementById('analysis-status') as HTMLInputElement).value = this.analysisStatus;

      },
      error => {
        console.error('Error fetching Jira details:', error);
        alert('Failed to load Jira details. Please check the Jira ID and try again. Error: ' + (error.error?.message || error.message));
        this.clearTicketDetailsFields();
      }
    );
  }


  onAnalyzeJira(): void {
    const jiraId = this.jiraIdInput.trim();
    const project = this.selectedProject;
    const user = this.appService.getUser();

    if (!jiraId) {
      alert('Please enter a Jira ID to analyze.');
      return;
    }
    if (!project) {
      alert('Please select a Project.');
      return;
    }
    if (!user) {
      alert('User not logged in. Cannot perform analysis.');
      return;
    }


    console.log('Analyzing Jira ID:', jiraId, 'Project:', project, 'User:', user);
    this.analysisStatus = 'Analyzing...';
    this.ai_status=this.analysisStatus;

    this.aiAnalysisText = 'Please wait while AI analyzes the ticket...';
    this.ai_analysis=this.aiAnalysisText;

    (document.getElementById('analysis-status') as HTMLInputElement).value = this.analysisStatus;
    (document.getElementById('ai-analysis-output') as HTMLDivElement).innerHTML = this.aiAnalysisText;

    this.appService.analyzeJiraTicket(project, jiraId, user).subscribe(
      (response: JiraAnalysisResponse) => {
        this.aiAnalysisResult = response;
	      this.ai_status = response.AI_Status;
        console.log('AI Analysis Result:', this.aiAnalysisResult);

        const overallStatus = this.getOverallAnalysisStatus(response);
        //this.analysisStatus = overallStatus;
        //(document.getElementById('analysis-status') as HTMLInputElement).value = this.analysisStatus;
        (document.getElementById('analysis-status') as HTMLInputElement).value = this.ai_status;
        //this.ai_status=this.analysisStatus;

        this.aiAnalysisText = this.formatAnalysisResponse(response);
        console.log("testing",this.aiAnalysisText);

        this.ai_analysis = this.aiAnalysisText;
        (document.getElementById('ai-analysis-output') as HTMLDivElement).innerHTML = this.aiAnalysisText;

        const rejectCategoryElement = (document.getElementById('reject-category') as HTMLSelectElement);
        let rejectionCategoryValue = response['Rejection Category'] || '';
        console.log('Backend Rejection Category (raw):', rejectionCategoryValue);
        this.reject_Category=rejectionCategoryValue;
        rejectionCategoryValue = rejectionCategoryValue.trim();
        if (rejectionCategoryValue.endsWith('.')) {
          rejectionCategoryValue = rejectionCategoryValue.slice(0, -1);
        }

        console.log('Cleaned Rejection Category for dropdown:', rejectionCategoryValue);
        const optionExists = Array.from(rejectCategoryElement.options).some(
          option => option.value === rejectionCategoryValue
        );

        console.log('Option exists in dropdown:', optionExists);

        if (optionExists) {
          rejectCategoryElement.value = rejectionCategoryValue;
          console.log('Dropdown value set to:', rejectionCategoryValue);
        } else {
          rejectCategoryElement.value = 'NA';
          console.log('Dropdown value defaulted to NA. Cleaned value was:', rejectionCategoryValue);
        }

        // alert('Jira analysis complete!');

        console.log('Jira analysis complete!');
	this.buttonsDisabled = false;
      },
      error => {
        console.error('Error analyzing Jira:', error);
        alert('Failed to analyze Jira. Error: ' + (error.error?.message || error.message));
        this.analysisStatus = 'Error';
        this.aiAnalysisText = 'Error during analysis: ' + (error.error?.message || error.message);
        (document.getElementById('analysis-status') as HTMLInputElement).value = this.analysisStatus;
        (document.getElementById('ai-analysis-output') as HTMLDivElement).innerHTML = '';
      }
    );
  }

  onAnalyzeTicket(): void {
    const jiraId = this.jiraIdInput.trim();
    if (!jiraId) {
      alert('Please enter a Jira ID.');
      return;
    }

    if (!this.ticketDetails || !this.ticketDetails.attachments) {
      // This means onLoadJira didn't successfully load ticketDetails or attachments.
      // Check console for errors during onLoadJira.
      alert('Jira ticket details or attachments are not loaded. Please click "Load" first.');
      return;
    }

    // THIS IS THE CRITICAL LINE FOR PASSING ATTACHMENT NAMES
    const attachmentFileNames = this.ticketDetails.attachments; // Expecting "file1.txt, file2.log"

    // Debugging: Log the values *just before* navigation
    console.log('onAnalyzeTicket: Navigating with jiraId:', jiraId);
    console.log('onAnalyzeTicket: Navigating with attachmentFileNames:', attachmentFileNames);

    if (!attachmentFileNames) {
      alert('No attachment files found for this Jira ID.');
      return;
    }

    this.router.navigate(['/traceAnalysis'])
  }

  onAccept() {
    this.buttonsDisabled = true;
    const payload = {
      jiraid: this.jiraIdInput,
      status: "Accept",
      ai_status: this.ai_status,
      ai_analysis: this.ai_analysis,
      reject_category: this.reject_Category,
    };
    this.appService.updateTicketStatus(payload).subscribe(res => {
      alert('Updated JIRA Successfully')
      console.log('Ticket accepted:', res);
    });
  }

  onDeny() {
    this.buttonsDisabled = true;
    const payload = {
      jiraid: this.jiraIdInput,
      status: "Decline",
      ai_status: this.ai_status,
      ai_analysis: this.ai_analysis,
      reject_category: this.reject_Category,
    };
    this.appService.updateTicketStatus(payload).subscribe(res => {
      console.log('Ticket denied:', res);
      alert('Updated JIRA Successfully')
      // Handle deny logic here
    });

  }

  private clearDisplayFields(): void {
    (document.getElementById('summary') as HTMLTextAreaElement).value = '';
    (document.getElementById('description') as HTMLTextAreaElement).value = '';
    (document.getElementById('environment') as HTMLTextAreaElement).value = '';
    (document.getElementById('attachment') as HTMLInputElement).value = '';
    (document.getElementById('analysis-status') as HTMLInputElement).value = '';
    (document.getElementById('ai-analysis-output') as HTMLDivElement).innerHTML = '';
    // Reset reject category to a default state, e.g., 'NA' or first option
    (document.getElementById('reject-category') as HTMLSelectElement).value = 'NA';
  }

  private clearTicketDetailsFields(): void {
    this.ticketDetails = null;
    this.aiAnalysisResult = null;
    this.analysisStatus = '';
    this.aiAnalysisText = '';
    this.clearDisplayFields();
    (document.getElementById('reject-category') as HTMLSelectElement).value = 'NA'; // Ensure consistent reset
  }

  private getOverallAnalysisStatus(response: JiraAnalysisResponse): string {
    const isDescriptionComplete = response.Description === 'Complete';
    const isEnvironmentComplete = response.Environment === 'Complete';
    const isAttachmentsComplete = response.Attachments === 'Complete';

    if (isDescriptionComplete && isEnvironmentComplete && isAttachmentsComplete) {
      return 'Accepted';
    } else {
      return 'Done';
    }
  }

  private formatAnalysisResponse(response: JiraAnalysisResponse): string {
    let formattedText = 'AI Analysis Report:\n';

    formattedText += `Attachments: ${response.Attachments}\n`;
    formattedText += `Description: ${response.Description}\n`;
    formattedText += `Environment: ${response.Environment}\n`;

    if (response['Reason for rejection'] && response['Reason for rejection'] !== 'NA') {
      formattedText += `Reason for rejection: ${response['Reason for rejection']}\n`;
    }
    return formattedText.replace(/\n/g, '\n');
  }
}
