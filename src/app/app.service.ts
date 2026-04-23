import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AnnotationStyle } from 'ng-apexcharts';
import { BehaviorSubject, Observable, map } from 'rxjs';

interface DeviceFiles {
  [deviceName: string]: string[];
}

interface LogContentResponse {
  message: string;
}

interface GenerateInsightsRequest {
  filelist: string[];
  prompt: string;
  jiraid: string;
}

interface GenerateInsightsResponse {
  response: string;
}

export interface JiraAttachment {
  filename: string;
  content: string;
}

export interface JiraTicketListItem {
  _id: string; // MongoDB's default ID
  jiraid: string;
  project: string;
  summary: string;
  description: string;
  environment: string;
  comments: string[]; // Assuming comments is an array of strings
  attachments: string; // Or string[] if it's an array of attachment names
  ai_status: string;
  ai_analysis: string;
  rejection_category: string;
  createdby: string;
  // Add pullts and updatedts if they are consistently present in your DB documents
  pullts?: string; // Optional if not always there
  updatedts?: string; // Optional if not always there

}

export interface JiraTicketDetails {
  _id?: string; // Add if you want to include MongoDB's _id
  jiraid: string;
  project: string;
  summary: string;
  description: string;
  environment: string;
  comments: string[]; // Change to string[] if your backend sends a list for comments
  attachments: string; // This looks correct if your backend always sends "abc.txt, aa.log" as a single string
  ai_status: string;
  ai_analysis: string;
  rejection_category: string;
  createdby: string;
  pullts?: string; // Add if your DB documents contain these
  updatedts?: string; // Add if your DB documents contain these
}

export interface JiraAnalysisResponse {
  Description: string;
  Environment: string;
  Attachments: string;
  AI_Status: string;
  'Reason for rejection': string; // Note: key with space, access with ['Reason for rejection']
  'Rejection Category': string; // Note: key with space, access with ['Rejection Category']
}


@Injectable({
  providedIn: 'root'
})

export class AppService {
  user: any;
  private sideNav = new BehaviorSubject<any>('');
  private ticketDetails = new BehaviorSubject<any>('');
  private userStory = new BehaviorSubject<any>('');

  userStoryData = this.userStory.asObservable();
  ticketData = this.ticketDetails.asObservable();
  sideNavData = this.sideNav.asObservable();

  constructor(private http: HttpClient) { }

  private baseUrl = '/api';

  isAuthenticated() {
    if (this.getUser()) {
      return true;
    } else {
      return false;
    }
  }


  getUser() {
    this.user = sessionStorage.getItem('userName')
    return this.user;
  }

  sideNavShowEvent(navData: any) {
    this.sideNav.next(navData);
  }
  ticketDetailEvent(data: any) {
    this.ticketDetails.next(data);
  }

  userStoryDataShowEvent(story: any) {
    this.userStory.next(story);
  }

  // workspace
  getCount() {
    const url = this.baseUrl + "/dashboard/" + this.user;
    return this.http.get(url);
  }

  getExecutionStatus() {
    const url = this.baseUrl + "/executionStatus/" + this.user;
    return this.http.get(url);
  }

  getReportPieData() {
    const url = this.baseUrl + "/tktmgmt/report/i123/" + this.user;
    return this.http.get(url);
  }


  getAllExecutionStatus() {
    const url = this.baseUrl + "/allExecutionStatus/" + this.user;
    return this.http.get(url);
  }

  getBugStatus() {
    const url = this.baseUrl + "/bug/" + this.user;
    return this.http.get(url);
  }


  // askMe
  askMe(query: any) {
    const url = this.baseUrl + "/ask";
    return this.http.post(url, query);
  }

  feedback(data: any) {
    const url = this.baseUrl + "/feedback_api";
    return this.http.post(url, data);
  }

  // projects
  getProjectData() {
    const url = this.baseUrl + "/projects/" + this.user;
    return this.http.get(url);
  }

  getProjectlist() {
    const url = this.baseUrl + "/projects/" + this.user;
    return this.http.get(url);
  }

  createProject(data: any) {
    const url = this.baseUrl + "/projects/" + this.user;
    return this.http.post(url, data);
  }

  updateProject(data: any, id: any) {
    const url = this.baseUrl + "/projects/" + this.user + "/" + id;
    return this.http.put(url, data);
  }

  deleteProject(id: any) {
    const url = this.baseUrl + "/projects/" + this.user + "/" + id;
    return this.http.delete(url, id);
  }

  loadProjectDetails(id: any) {
    const url = this.baseUrl + "/projects/" + this.user + "/" + id;
    return this.http.get(url);
  }

  fetchJiraProject() {
    const url = this.baseUrl + "/jira/projects/";
    return this.http.get(url);
  }

  getProjectdata(data: any) {
    const url = this.baseUrl + "/projectData/" + this.user;
    return this.http.post(url, data);
  }

  //user story
  getUserStory() {
    const url = this.baseUrl + "/userstory/" + this.user;
    return this.http.get(url);
  }

  getUserStoryForProject(project: any) {
    const url = this.baseUrl + "/userstory/" + project + "/" + this.user;
    return this.http.get(url);
  }

  loadUserStory(uId: any) {
    const url = this.baseUrl + "/testcases/" + this.user + "/" + uId;
    return this.http.get(url);
  }

  getMultipleUserstory(data: any) {
    const url = this.baseUrl + "/testcases/" + this.user;
    return this.http.post(url, data);
  }

  deleteUserStory(id: any) {
    const url = this.baseUrl + "/userstory/" + this.user + "/" + id;
    return this.http.delete(url, id);
  }

  createUserStory(data: any) {
    const url = this.baseUrl + "/userstory/" + this.user;
    return this.http.post(url, data);
  }

  fetchJiraUserStory(projectKey: any) {
    const url = this.baseUrl + "/jira/userstory/" + projectKey;
    return this.http.get(url);
  }

  //report 
  report() {
    const url = this.baseUrl + "/tktmgmt/jira/all/i123/" + this.user;
    return this.http.get(url);
  }

  //testbed 
  getDevices() {
    const url = "assets/Devices.json"
    return this.http.get(url);
  }

  addTestbedData(data: any) {
    const url = this.baseUrl + "/testbed/" + this.user;
    return this.http.post(url, data);
  }

  getTestbedData() {
    const url = this.baseUrl + "/testbed/" + this.user;
    return this.http.get(url);
  }

  updateTestbedData(data: any, id: any) {
    const url = this.baseUrl + "/testbed/" + this.user + "/" + id;
    return this.http.put(url, data);
  }

  deleteTestbedData(id: any) {
    const url = this.baseUrl + "/testbed/" + this.user + "/" + id;
    return this.http.delete(url);
  }

  // Testcase management
  getAnswer(query: any, type: any) {
    const url = this.baseUrl + "/ask/tm/" + type;
    return this.http.post(url, query);
  }

  execute(obj: any) {
    const url = this.baseUrl + "/execute/" + this.user;
    return this.http.post(url, obj);
  }

  rca(obj: any) {
    const url = this.baseUrl + "/tsoutput/" + this.user;
    return this.http.post(url, obj);
  }

  deleteTestCase(tc_id: any) {
    const url = this.baseUrl + "/userstory/tc/" + this.user + "/" + tc_id;
    return this.http.delete(url, tc_id);
  }

  createJira(data: any) {
    const url = this.baseUrl + "/jira/" + this.user;
    return this.http.post(url, data)
  }

  updateJira(data: any, jiraId: any) {
    const url = this.baseUrl + "/jira/" + jiraId;
    return this.http.put(url, data)
  }

  createChildJira(data: any) {
    const url = this.baseUrl + "/jira/createchild";
    return this.http.post(url, data)
  }

  updateChildJira(data: any) {
    const url = this.baseUrl + "/jira/updatechild";
    return this.http.put(url, data)
  }

  // Jira settings
  getFormData() {
    const url = this.baseUrl + "/settings/jira";
    return this.http.get(url);
  }

  addFormData(data: any) {
    const url = this.baseUrl + "/settings/jira";
    return this.http.put(url, data);
  }

  EditFormData(data: any) {
    const url = this.baseUrl + "/settings/jira";
    return this.http.put(url, data);
  }

  deleteFormData(rowId: any) {
    const url = this.baseUrl + "/settings/jira/" + rowId;
    return this.http.delete(url);
  }

  // file upload
  uploadFile(data: any, projectName: any) {
    const url = this.baseUrl + "/upload/" + this.user + "/" + projectName;
    return this.http.post(url, data)
  }

  getFileList() {
    const url = this.baseUrl + "/files/" + this.user;
    return this.http.get(url);
  }

  downloadFile(projectName: any, fileName: any) {
    const url = this.baseUrl + "/download/" + this.user + "/" + projectName + "/" + fileName;
    return this.http.get(url, { responseType: 'blob' });
  }

  runIngest(projectName: any, fileName: any) {
    const url = this.baseUrl + "/ingest/" + this.user + "/" + projectName + "/" + fileName;
    return this.http.post(url, fileName);
  }

  getTestDeviceLogs(): Observable<DeviceFiles> {
    // const user = this.getUser();
    const url = this.baseUrl + `/insight/files/${this.user}`;
    return this.http.get<DeviceFiles>(url);
  }

  // getLogContent(user: string, directory: string, filename: string): Observable<string> {
  //   const url = this.baseUrl + `/insight/log/${user}/${directory}/${filename}`;
  //   return this.http.get<LogContentResponse>(url).pipe(
  //     map(response => response.message)
  //   );
  // }

  getLogContent(jiraId: string, user: string, filename: string): Observable<string> {
    // Construct the URL exactly as your backend expects it
    const url = this.baseUrl + `/tktmgmt/log/${jiraId}/${filename}/${user}`;
    return this.http.get<LogContentResponse>(url).pipe(
      map(response => response.message) // Extract the 'message' field from the JSON response
    );
  }

  generateInsights(prompt: string, filelist: string[], jiraid: string): Observable<GenerateInsightsResponse> {
    // const user = this.getUser();
    const url = this.baseUrl + `/tktmgmt/log/analyze/${this.user}`;
    const body: GenerateInsightsRequest = {
      filelist: filelist,
      prompt: prompt,
      jiraid: jiraid
    };
    return this.http.post<GenerateInsightsResponse>(url, body);
  }

  getAllJiraTickets(projectId: string, user: string): Observable<JiraTicketListItem[]> {
    const url = `${this.baseUrl}/tktmgmt/jira/all/${projectId}/${user}`;
    return this.http.get<{ message: JiraTicketListItem[] }>(url).pipe(
      map(response => response.message) // Directly return the 'message' content
    );
  }

  getJiraTicketDetails(projectId: string, jiraId: string, user: string): Observable<JiraTicketDetails> {
    const url = `${this.baseUrl}/tktmgmt/jira/${projectId}/${jiraId}/${this.user}`;
    return this.http.get<{ message: JiraTicketDetails }>(url).pipe(
      map(response => response.message) // Your backend sends the data in a 'message' key
    );
  }

  analyzeJiraTicket(project: string, jiraId: string, user: string): Observable<JiraAnalysisResponse> {
    const url = `${this.baseUrl}/tktmgmt/jira/analyze/${this.user}`;
    const body = { project: project, jira: jiraId };
    return this.http.post<{ message: JiraAnalysisResponse }>(url, body).pipe(
      map(response => response.message) // <--- Now, it directly maps the message object
    );
  }
  // inside AppService

  updateTicketStatus(payload: any) {
    const url = `${this.baseUrl}/tktmgmt/update/${this.user}`;
    return this.http.post(url, payload);
  }

  checkDuplicates(jiraid: string) {    
    const url = `${this.baseUrl}/tktmgmt/dup/${jiraid}/${this.user}`;
    return this.http.get(url);
  }
}
