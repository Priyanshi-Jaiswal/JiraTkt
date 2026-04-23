import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AppService } from '../../app.service';
import { Subscription } from 'rxjs';

interface Device {
  name: string;
  files: string[];
}

interface LogEntry {
  name: string;
  logs: string;
}

interface ChatMessage {
  type: 'question' | 'answer' | 'loading';
  text?: string;
}

@Component({
  selector: 'app-trace-analysis',
  templateUrl: './trace-analysis.component.html',
  styleUrl: './trace-analysis.component.scss'
})
export class TraceAnalysisComponent implements OnInit, OnDestroy {

  isSidenavHidden: boolean = false;
  devices: Device[] = [];
  selectedDevice: Device | null = null;
  // allFiles: { device: string, file: string }[] = []; // Not needed if we only deal with route attachments or simple device lists
  // filteredFiles: { device: string, file: string }[] = []; // Not needed if we only deal with route attachments
  filteredSelectedDeviceFiles: string[] = []; // For filtering files within the selected device
  selectedFiles: { device: string, file: string }[] = []; // Stores selected files for analysis
  displayedLogs: LogEntry[] = [];
  selectedTabIndex: number = 0;

  projects: any[] = [];
  selectedProject: string = '';
  promptQuery: string = '';
  chatHistory: ChatMessage[] = [];
  ticketData: any;
  list = [];

  // Properties to hold Jira data from route
  attachmentFileNamesFromRoute: string[] = []; // Store the attachment content
  attachmentContentFromRoute: string[] = [];

  private queryParamsSubscription: Subscription | undefined;
  private getDevicesSubscription: Subscription | undefined;
  private logContentSubscriptions: { [key: string]: Subscription } = {};

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private appService: AppService,
  ) { }

  ngOnInit(): void {
    this.appService.ticketData.subscribe((data: any) => {
      this.ticketData = data;
      console.log("one");
      console.log("testing data", this.ticketData.attachments);
      if (this.ticketData) {
        this.setupDevicesAndFiles();
      }

      // this.list=this.ticketData.attachments;

    })

    // Load projects for the dropdown
    this.appService.getProjectlist().subscribe(
      (data: any) => {
        this.projects = data['response'];
        // Optionally set a default project if needed
        if (this.projects.length > 0) {
          this.selectedProject = this.projects[0]._id;
        }
      },
      error => {
        console.error('Error fetching projects:', error);
      }
    );
  }


  ngOnDestroy(): void {
    // Unsubscribe to prevent memory leaks when the component is destroyed
    if (this.queryParamsSubscription) {
      this.queryParamsSubscription.unsubscribe();
    }
    if (this.getDevicesSubscription) {
      this.getDevicesSubscription.unsubscribe();
    }
    for (const key in this.logContentSubscriptions) {
      if (this.logContentSubscriptions.hasOwnProperty(key)) {
        this.logContentSubscriptions[key].unsubscribe();
      }
    }
  }


  setupDevicesAndFiles(): void {
    // Always clear existing data structures before populating them
    this.devices = [];
    this.selectedFiles = [];
    this.displayedLogs = [];
    this.selectedDevice = null;
    this.filteredSelectedDeviceFiles = [];

    console.log('trace-analysis: setupDevicesAndFiles - Starting population.');

    // 1. Add 'Jira Attachments' device
    if (true) {
      console.log("two");
      const jiraDeviceName = `Jira: ${this.ticketData.jiraid}`;
      const jiraDevice: Device = {
        name: jiraDeviceName,
        files: this.ticketData.attachments
      };
      console.log("3");
      this.devices.push(jiraDevice);
      console.log("4", jiraDevice);
      console.log('trace-analysis: setupDevicesAndFiles - Added Jira Device:', jiraDevice);

      // Automatically select the Jira device if it's the first one, or if no other device is selected
      if (!this.selectedDevice) { // More explicit check
        this.selectedDevice = jiraDevice;
        this.filteredSelectedDeviceFiles = Array.isArray(this.selectedDevice.files)
          ? [...this.selectedDevice.files]
          : [];
        console.log('trace-analysis: setupDevicesAndFiles - Selected Jira Device. Filtered files:', this.filteredSelectedDeviceFiles);
      }
    } else {
      console.log('trace-analysis: setupDevicesAndFiles - No Jira ID or attachments to add for Jira Device.');
    }

    // 2. Add other devices from API (existing functionality)
    // Ensure to unsubscribe from previous calls if setupDevicesAndFiles is called multiple times
    if (this.getDevicesSubscription) {
      this.getDevicesSubscription.unsubscribe();
    }
    // this.getDevicesSubscription = this.appService.getTestDeviceLogs().subscribe(
    //    (data: any) => {
    //      const otherDevices = Object.keys(data).map(deviceName => ({
    //        name: deviceName,
    //        files: Array.isArray(data[deviceName]) ? data[deviceName] : []
    //      }));
    //      this.devices.push(...otherDevices);

    //      console.log('trace-analysis: setupDevicesAndFiles - All devices after adding others:', this.devices);

    //      // If no device was selected yet, select the first available from the combined list
    //      if (!this.selectedDevice && this.devices.length > 0) {
    //        this.selectedDevice = this.devices[0];
    //        this.filteredSelectedDeviceFiles = Array.isArray(this.selectedDevice.files)
    //                                           ? [...this.selectedDevice.files]
    //                                           : [];
    //        console.log('trace-analysis: setupDevicesAndFiles - Selected first available device:', this.selectedDevice);
    //      }
    //    },
    //    error => {
    //      console.error('Error fetching general device logs:', error);
    //    }
    // );
  }



  // --- Sidenav and Device/File Management ---

  toggleSidenav(): void {
    this.isSidenavHidden = !this.isSidenavHidden;
    this.appService.sideNavShowEvent(!this.isSidenavHidden);
  }

  initializeDevicesAndFiles(): void {
    // Clear arrays to prevent duplicates on re-initialization (e.g., if route changes multiple times)
    this.devices = [];
    this.selectedFiles = [];
    this.displayedLogs = [];
    this.selectedDevice = null; // Reset selected device
    this.filteredSelectedDeviceFiles = [];

    console.log('initializeDevicesAndFiles: Starting population.');

    // 1. Add 'Jira Attachments' device
    if (true) {
      const jiraDeviceName = `Jira: ${this.ticketData.jiraId}`;
      const jiraDevice: Device = {
        name: jiraDeviceName,
        files: this.ticketData.attachments
      };
      this.devices.push(jiraDevice);
      console.log('initializeDevicesAndFiles: Added Jira Device:', jiraDevice);

      // Automatically select the Jira device if it's the first one added
      // This is crucial for it to appear in the UI initially
      if (this.devices.length === 1) { // Or if (this.selectedDevice === null) {
        this.selectedDevice = jiraDevice;

        if (Array.isArray(this.selectedDevice.files)) {
          this.filteredSelectedDeviceFiles = [...this.selectedDevice.files];
        } else {
          console.error('INIT DEVICES: selectedDevice.files is not an array for Jira Device!', this.selectedDevice.files);
          this.filteredSelectedDeviceFiles = []; // Fallback to empty array
        }
        console.log('INIT DEVICES: Selected Jira Device. Filtered files:', this.filteredSelectedDeviceFiles);
      }
    } else {
      console.log('INIT DEVICES: No Jira ID or attachments to add for Jira Device.');
    }

    //     this.filteredSelectedDeviceFiles = [...this.selectedDevice.files]; // Populate filtered files
    //     console.log('initializeDevicesAndFiles: Selected Jira Device:', this.selectedDevice);
    //   }
    // } else {
    //   console.log('initializeDevicesAndFiles: No Jira ID or attachments to add.');
    // }

    // ... (Optional) getTestDeviceLogs subscription ...
    // this.appService.getTestDeviceLogs().subscribe(
    //     (data: any) => {
    //         const otherDevices = Object.keys(data).map(deviceName => ({
    //             name: deviceName,
    //             files: data[deviceName]
    //         }));
    //         // Debugging: Log other devices if fetched
    //         console.log('initializeDevicesAndFiles: Other devices fetched:', otherDevices);
    //         this.devices.push(...otherDevices);

    //         if (!this.selectedDevice && this.devices.length > 0) {
    //             this.selectedDevice = this.devices[0];
    //             this.filteredSelectedDeviceFiles = [...this.selectedDevice.files];
    //         }
    //     },
    //     error => {
    //         console.error('Error fetching general device logs:', error);
    //     }
    // );
  }





  selectDevice(device: Device): void {
    this.selectedDevice = device;
    this.filteredSelectedDeviceFiles = [...this.selectedDevice.files];
    const searchInput = document.querySelector('.file-search-bar input') as HTMLInputElement;
    if (searchInput) {
      searchInput.value = '';
    }
  }

  isActive(device: Device): boolean {
    return this.selectedDevice === device;
  }

  // filterFiles(event: Event): void {
  //   const searchTerm = (event.target as HTMLInputElement).value.toLowerCase();
  //   if (this.selectedDevice) {
  //     this.filteredSelectedDeviceFiles = this.selectedDevice.files.filter(file =>
  //       file.toLowerCase().includes(searchTerm)
  //     );
  //   }
  // }


  filterFiles(event: Event): void {
    const searchTerm = (event.target as HTMLInputElement).value.toLowerCase();
    if (this.selectedDevice) {
      // Defensive check: Ensure selectedDevice.files is an array before filtering
      if (Array.isArray(this.selectedDevice.files)) {
        this.filteredSelectedDeviceFiles = this.selectedDevice.files.filter(file =>
          file.toLowerCase().includes(searchTerm)
        );
      } else {
        console.error('FILTER FILES: selectedDevice.files is not an array!', this.selectedDevice.files);
        this.filteredSelectedDeviceFiles = []; // Fallback
      }
    } else {
      this.filteredSelectedDeviceFiles = []; // No device selected, no files
    }
    console.log('FILTER FILES: Search term:', searchTerm, 'Filtered files:', this.filteredSelectedDeviceFiles);
  }

  isSelectedFile(deviceName: string, fileName: string): boolean {
    return this.selectedFiles.some(f => f.device === deviceName && f.file === fileName);
  }

  // toggleFileSelection(fileName: string, isChecked: boolean, deviceName: string): void {
  //   const fullPathIdentifier = `${deviceName}/${fileName}`; // Unique identifier for selection

  //   if (isChecked) {
  //     // Prevent adding duplicate files
  //     if (this.isSelectedFile(deviceName, fileName)) {
  //         console.warn(`File ${fileName} from ${deviceName} is already selected.`);
  //         return;
  //     }
  //     this.selectedFiles.push({ device: deviceName, file: fileName });

  //     const currentUser = this.appService.getUser();
  //     if (!currentUser) {
  //       alert('User not logged in. Cannot fetch log content.');
  //       this.selectedFiles = this.selectedFiles.filter(f => `${f.device}/${f.file}` !== fullPathIdentifier);
  //       return;
  //     }

  //     let apiJiraId = '';
  //     if (deviceName.startsWith('Jira:')) {
  //       apiJiraId = this.jiraIdFromRoute || ''; // Use the actual Jira ID from route params
  //       if (!apiJiraId) {
  //         console.error('Jira ID from route is missing for Jira attachment, cannot fetch content.');
  //         alert('Cannot load Jira attachment: Jira ID is missing.');
  //         this.selectedFiles = this.selectedFiles.filter(f => `${f.device}/${f.file}` !== fullPathIdentifier);
  //         return;
  //       }
  //     } else {
  //       // For non-Jira devices, the deviceName *is* the ID required by getLogContent's first parameter
  //       // This assumes non-Jira logs also use the same API structure /api/tktmgmt/log/<deviceId>/<filename>/<user>
  //       // If they use a different endpoint, you'd need a separate appService method for them.
  //       apiJiraId = deviceName;
  //     }


  //     this.appService.getLogContent(apiJiraId, currentUser, fileName).subscribe(
  //       logContent => {
  //         this.displayedLogs.push({ name: fileName, logs: logContent });
  //         this.selectedTabIndex = this.displayedLogs.length - 1; // Focus on the new tab
  //       },
  //       error => {
  //         console.error(`Error fetching log content for ${fullPathIdentifier}:`, error);
  //         alert(`Failed to load log content for ${fileName}. Error: ${error.error?.message || error.message}`);
  //         // Remove from selectedFiles if loading failed
  //         this.selectedFiles = this.selectedFiles.filter(f => `${f.device}/${f.file}` !== fullPathIdentifier);
  //       }
  //     );
  //   } else {
  //     // Deselecting a file
  //     this.selectedFiles = this.selectedFiles.filter(f => f.device !== deviceName || f.file !== fileName);
  //     this.displayedLogs = this.displayedLogs.filter(log => log.name !== fileName); // Assumes filenames are unique for tabs

  //     // Adjust selectedTabIndex
  //     if (this.selectedTabIndex >= this.displayedLogs.length && this.displayedLogs.length > 0) {
  //       this.selectedTabIndex = this.displayedLogs.length - 1;
  //     } else if (this.displayedLogs.length === 0) {
  //       this.selectedTabIndex = 0; // Or -1 if no tabs should be selected
  //     }
  //   }
  // }


  toggleFileSelection(fileName: string, isChecked: boolean, deviceName: string): void {
    const fullPathIdentifier = `${deviceName}/${fileName}`; // Unique key for managing subscriptions/logs

    if (isChecked) {
      // Prevent adding duplicate files
      if (this.isSelectedFile(deviceName, fileName)) {
        console.warn(`File ${fileName} from ${deviceName} is already selected.`);
        return;
      }
      this.selectedFiles.push({ device: deviceName, file: fileName });

      const currentUser = this.appService.getUser();
      if (!currentUser) {
        alert('User not logged in. Cannot fetch log content.');
        // If user is not logged in, remove the file from selectedFiles immediately
        this.selectedFiles = this.selectedFiles.filter(f => `${f.device}/${f.file}` !== fullPathIdentifier);
        // this.cdr.detectChanges(); // Update UI
        return;
      }

      let apiJiraId = '';
      if (deviceName.startsWith('Jira:')) {
        apiJiraId = this.ticketData.jiraid || ''; // Use jiraId from route for Jira attachments
        if (!apiJiraId) {
          console.error('Jira ID from route is missing for Jira attachment, cannot fetch content.');
          alert('Cannot load Jira attachment: Jira ID is missing.');
          this.selectedFiles = this.selectedFiles.filter(f => `${f.device}/${f.file}` !== fullPathIdentifier);
          // this.cdr.detectChanges(); // Update UI
          return;
        }
      } else {
        // For non-Jira devices, assume deviceName itself is the identifier needed by the API
        apiJiraId = deviceName;
      }

      // *** CALL THE NEW API SERVICE METHOD HERE ***
      // Store the subscription so it can be unsubscribed later
      this.logContentSubscriptions[fullPathIdentifier] = this.appService.getLogContent(apiJiraId, currentUser, fileName).subscribe(
        logContent => {
          this.displayedLogs.push({ name: fileName, logs: logContent });
          this.selectedTabIndex = this.displayedLogs.length - 1; // Select the newly opened tab
          // this.cdr.detectChanges(); // Trigger change detection to update tabs
          console.log(`trace-analysis: Fetched content for ${fileName}. Total tabs: ${this.displayedLogs.length}`);
        },
        error => {
          console.error(`Error fetching log content for ${fullPathIdentifier}:`, error);
          alert(`Failed to load log content for ${fileName}. Error: ${error.error?.message || error.message}`);
          // Remove the file from selectedFiles and displayedLogs if fetching fails
          this.selectedFiles = this.selectedFiles.filter(f => `${f.device}/${f.file}` !== fullPathIdentifier);
          this.displayedLogs = this.displayedLogs.filter(log => log.name !== fileName);
          // Adjust selectedTabIndex if the failed tab was the active one
          if (this.selectedTabIndex >= this.displayedLogs.length && this.displayedLogs.length > 0) {
            this.selectedTabIndex = this.displayedLogs.length - 1;
          } else if (this.displayedLogs.length === 0) {
            this.selectedTabIndex = 0; // Or a specific empty state tab index
          }
          // this.cdr.detectChanges(); // Update UI after error
        }
      );
    } else {
      // Logic for unchecking a file (closing a tab)
      this.selectedFiles = this.selectedFiles.filter(f => f.device !== deviceName || f.file !== fileName);
      this.displayedLogs = this.displayedLogs.filter(log => log.name !== fileName);

      // Unsubscribe from the log content observable if it exists
      if (this.logContentSubscriptions[fullPathIdentifier]) {
        this.logContentSubscriptions[fullPathIdentifier].unsubscribe();
        delete this.logContentSubscriptions[fullPathIdentifier];
      }

      // Adjust selectedTabIndex after closing a tab
      if (this.selectedTabIndex >= this.displayedLogs.length && this.displayedLogs.length > 0) {
        this.selectedTabIndex = this.displayedLogs.length - 1;
      } else if (this.displayedLogs.length === 0) {
        this.selectedTabIndex = 0;
      }
      // this.cdr.detectChanges(); // Update UI after closing tab
      console.log(`trace-analysis: Closed tab for ${fileName}. Remaining tabs: ${this.displayedLogs.length}`);
    }
  }


  // closeTab(fileName: string, index: number): void {
  //   // Determine the device name associated with this file to properly deselect it
  //   // This is a potential weak spot if filenames are not unique across devices.
  //   // A more robust solution for `closeTab` would be to pass `deviceName` as well,
  //   // or store a unique identifier in `displayedLogs` that includes `deviceName`.
  //   const logEntryToClose = this.displayedLogs[index];
  //   if (!logEntryToClose) return;

  //   // Remove from displayedLogs
  //   this.displayedLogs.splice(index, 1);

  //   // Find and remove from selectedFiles using a more specific match if possible
  //   // This part might need refinement if 'fileName' is not unique globally
  //   // For now, it tries to match based on the name from the closed tab.
  //   this.selectedFiles = this.selectedFiles.filter(f => f.file !== logEntryToClose.name);


  //   // Adjust selectedTabIndex
  //   if (this.selectedTabIndex >= this.displayedLogs.length && this.displayedLogs.length > 0) {
  //     this.selectedTabIndex = this.displayedLogs.length - 1;
  //   } else if (this.displayedLogs.length === 0) {
  //     this.selectedTabIndex = 0;
  //   }
  // }


  closeTab(fileName: string, index: number): void {
    // The close button in the tab might only pass fileName and index.
    // To correctly remove from selectedFiles, we might need the deviceName.
    // A robust way would be to pass logEntry itself or find it via index.
    const logEntryToClose = this.displayedLogs[index];
    if (!logEntryToClose) return;

    // Find the deviceName associated with this file.
    // This assumes `logEntryToClose.name` is just the filename,
    // and `selectedFiles` has the full `device` property.
    const correspondingSelectedFile = this.selectedFiles.find(f => f.file === logEntryToClose.name);
    let deviceNameForClose = '';
    if (correspondingSelectedFile) {
      deviceNameForClose = correspondingSelectedFile.device;
    } else {
      // Fallback: If not found in selectedFiles, this might be an issue.
      // Or you could make 'logEntryToClose' store deviceName as well.
      console.warn('Could not find deviceName for file:', logEntryToClose.name, 'when closing tab.');
      // Attempt to guess deviceName if not found (less reliable)
      // For now, let's assume it was found or will cause issues for unchecking.
    }

    // Remove from displayedLogs
    this.displayedLogs.splice(index, 1);

    // Remove from selectedFiles (which will also uncheck the box)
    this.selectedFiles = this.selectedFiles.filter(f => f.device !== deviceNameForClose || f.file !== logEntryToClose.name);

    // Unsubscribe from its log content observable
    const fullPathIdentifier = `${deviceNameForClose}/${logEntryToClose.name}`;
    if (this.logContentSubscriptions[fullPathIdentifier]) {
      this.logContentSubscriptions[fullPathIdentifier].unsubscribe();
      delete this.logContentSubscriptions[fullPathIdentifier];
    }

    // Adjust selectedTabIndex
    if (this.displayedLogs.length > 0) {
      this.selectedTabIndex = Math.min(index, this.displayedLogs.length - 1);
    } else {
      this.selectedTabIndex = 0;
    }
    // this.cdr.detectChanges(); // Update UI after closing tab
    console.log(`trace-analysis: closeTab - Closed tab for ${logEntryToClose.name}. Remaining tabs: ${this.displayedLogs.length}`);
  }

  // --- AskMe/Analysis Section ---

  onProjectChange(event: any): void {
    this.selectedProject = event.value;
    console.log('Selected Project:', this.selectedProject);
  }

  submit(): void {
    if (!this.promptQuery.trim()) {
      alert('Please enter a prompt.');
      return;
    }
    if (this.selectedFiles.length === 0) {
      alert('Please select at least one log file for analysis.');
      return;
    }
    if (!this.selectedProject) {
      alert('Please select a project.');
      return;
    }

    // When calling generateInsights, you will send the *names* of the selected files
    // The backend will need to know how to resolve these names.
    // For the Jira attachment, you'll need to decide how your backend expects it.
    // E.g., if the backend has a way to get Jira attachment content by ID and filename.
    // If not, you might have to send the content as part of the prompt (though this is less scalable for large logs).
    const fileListForApi = this.selectedFiles.map(f => `${f.device}/${f.file}`);
    const fileList_analyze = this.selectedFiles.map(f => `${f.file}`);

    this.chatHistory.push({ type: 'question', text: this.promptQuery });
    this.chatHistory.push({ type: 'loading' });

    this.appService.generateInsights(this.promptQuery, fileList_analyze,  this.ticketData.jiraid).subscribe(
      response => {
        this.chatHistory.pop(); // Remove loading state
        this.chatHistory.push({ type: 'answer', text: response.response });
        this.promptQuery = ''; // Clear prompt input
      },
      error => {
        this.chatHistory.pop(); // Remove loading state
        this.chatHistory.push({ type: 'answer', text: `Error: ${error.error?.message || error.message}` });
        console.error('Error generating insights:', error);
      }
    );
  }
}
