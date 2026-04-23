import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { FileUploadComponent } from './main/file-upload/file-upload.component';
import { PromptsComponent } from './main/prompts/prompts.component';
import { TestCaseManagementComponent } from '././main/test-case-management/test-case-management.component';
import { LoginComponent } from '././shared/login/login.component';
import { JiraComponent } from './main/jira/jira.component';
import { UserStoryComponent } from './main/user-story/user-story.component';
import { ProjectsComponent } from './main/projects/projects.component';
import { MyWorkspaceComponent } from './main/my-workspace/my-workspace.component';
import { AuthGuard } from './auth.guard';
import { ReportComponent } from './main/report/report.component';
import { TestbedComponent } from './main/testbed/testbed.component';
import { SettingsComponent } from './main/settings/settings.component';
import { InsightsComponent } from './main/insights/insights.component';
import { TicketsComponent } from './main/tickets/tickets.component';
import { TicketDetailComponent } from './main/ticket-detail/ticket-detail.component';
import { TicketAnalysisComponent } from './main/ticket-analysis/ticket-analysis.component';
import { TraceAnalysisComponent } from './main/trace-analysis/trace-analysis.component';
import { CheckDuplicatesComponent } from './main/check-duplicates/check-duplicates.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },    
  { path: 'askMe', component: PromptsComponent, canActivate: [AuthGuard] },
  { path: 'fileUpload', component: FileUploadComponent, canActivate: [AuthGuard] },  
  { path: 'testCaseManagement', component: TestCaseManagementComponent, canActivate: [AuthGuard] },
  { path: 'userStory', component: UserStoryComponent, canActivate: [AuthGuard] },  
  { path: 'projects', component: ProjectsComponent, canActivate: [AuthGuard] }, 
  { path: 'workSpace', component: MyWorkspaceComponent, canActivate: [AuthGuard] },  
  { path: 'jira', component: JiraComponent, canActivate: [AuthGuard] },
  { path: 'report', component: ReportComponent, canActivate: [AuthGuard] },
  { path: 'testbed', component: TestbedComponent, canActivate: [AuthGuard] },
  { path: 'settings', component: SettingsComponent, canActivate: [AuthGuard] },
  { path: 'insights', component: InsightsComponent, canActivate: [AuthGuard] },
  { path: 'tickets', component: TicketsComponent, canActivate: [AuthGuard] },
  { path: 'ticketDetail', component: TicketDetailComponent, canActivate: [AuthGuard] },
  { path: 'checkDuplicate', component: CheckDuplicatesComponent, canActivate: [AuthGuard] },
  { path: 'ticketAnalysis', component: TicketAnalysisComponent, canActivate: [AuthGuard] },
  { path: 'traceAnalysis', component: TraceAnalysisComponent, canActivate: [AuthGuard] },
  { path: 'ticketAnalysis/:jiraid', component: TicketAnalysisComponent, canActivate: [AuthGuard] },
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: '**', redirectTo: 'login', pathMatch: 'full' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {

}
