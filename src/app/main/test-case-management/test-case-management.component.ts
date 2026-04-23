/*
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { AppService } from '../../../app/app.service';

@Component({
  selector: 'app-test-case-management',
  templateUrl: './test-case-management.component.html',
  styleUrls: ['./test-case-management.component.scss']
})

export class TestCaseManagementComponent implements OnInit {
  tabIndex: any;
  isShowSideNav = true;
  isLoading = false;
  isDisable = true;
  selectedLanguage: any;
  userStory: any;
  projects: any;
  selectedProject: any;
  userStoryData: any;
  path: any;
  jiraId: any;
  solution: any;
  output: any;
  isReloadNeed = false;
  isDoc = true;
  userStoryId: any;
  languages = ["Python", "Java", "Python-selenium", "JavaScript"];

  showRca: boolean[] = [];
  showOutput: boolean[] = [];
  isLoadingRca: boolean[] = [];
  isLoadingExecute: boolean[] = [];
  isShowCaseMsg: boolean[] = [];
  isShowScriptMsg: boolean[] = [];
  isLoadingScript: boolean[] = [];
  isDisableGenerateScript: boolean[] = [];

  status: any = [];
  bugId: any = [];
  bugKey: any = [];
  tabs: any = [];
  testCases: any = [];
  rcaOutput: any = [];
  testCaseKey: any = [];
  testScripts: any = [];
  testScriptKey: any = [];
  testCaseIssues: any = [];
  testScriptIssues: any = [];
  testScriptOutput: any = [];
  selectedLanguages: any = [];

  constructor(private appService: AppService, private route: ActivatedRoute, private router: Router) { }

  ngOnInit() {
    this.getProjectData();
    this.appService.sideNavData.subscribe(res => {
      if (res === "") {
        this.isShowSideNav = true;
      }
      if (res === true) {
        this.isShowSideNav = true;
      } else if (res === false) {
        this.isShowSideNav = false;
      }
    });
    this.route.queryParams.subscribe(params => {
      this.path = params['path'];
    });
    if (this.path) {
      this.isReloadNeed = true;
      this.getAllDetails();
    } else {
      this.isReloadNeed = false;
      this.reset();
    }
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        if (event.urlAfterRedirects.endsWith('/testCaseManagement') && this.isReloadNeed) {
          this.isReloadNeed = false;
          this.ngOnInit();
        }
      }
    });
  }

  getAllDetails() {
    this.appService.userStoryData.subscribe(res => {
      if (res) {
        if (res['isData']) {
          this.userStory = res['userstory'];
          this.userStoryId = res['userstory_id'];
          this.isLoadingScript = [];
          this.userStoryData = res['data']['response'];
          this.jiraId = res['jiraid'];
          this.selectedProject = this.userStoryData[0]['project'];
          for (var i = 0; i < this.userStoryData.length; i++) {
            this.tabs.push("Test Case " + (i + 1).toString())
            const testcase = {
              tc_id: this.userStoryData[i]["_id"],
              testcase: this.userStoryData[i]["testcase"]
            }
            this.testCases.push(testcase);
            this.testCaseIssues.push(this.userStoryData[i]['tc_jira']);
            this.testCaseKey.push(this.userStoryData[i]['tc_jira'].split("browse/")[1]);
            this.testScripts.push(this.userStoryData[i]['testscript'] ? this.userStoryData[i]['testscript'] : "");
            this.testScriptIssues.push(this.userStoryData[i]['ts_jira']);
            this.testScriptKey.push(this.userStoryData[i]['ts_jira'].split("browse/")[1]);
            this.selectedLanguages.push(this.userStoryData[i]['language'])
            this.selectedLanguage = this.selectedLanguages[i];
            this.testScriptOutput.push(this.userStoryData[i]['testScriptOutput']);
            this.status.push(this.userStoryData[i]['testScriptStatus'] ? this.userStoryData[i]['testScriptStatus'].toUpperCase() : this.userStoryData[i]['testScriptStatus']);
            this.rcaOutput.push(this.userStoryData[i]['rcaOutput'] ? this.userStoryData[i]['rcaOutput'] : "");
            this.showRca.push(this.userStoryData[i]['rcaOutput'] ? true : false);
            this.showOutput.push(this.userStoryData[i]['testScriptOutput'] ? true : false);
            this.bugId.push(this.userStoryData[i]['bug_id'] ? this.userStoryData[i]['bug_id'] : "");
            this.bugKey.push(this.userStoryData[i]['bug_id'] ? this.userStoryData[i]['bug_id'].split("browse/")[1] : "");
            this.isLoadingRca.push(false);
            this.isLoadingExecute.push(false);
            this.isShowCaseMsg.push(false);
            this.isShowScriptMsg.push(false);
            this.isLoadingScript.push(false);
            this.isDisableGenerateScript.push(true);
          }
        } else if (!res['isData']) {
          this.isDisable = false;
          this.jiraId = res['jiraid'];
          this.userStory = res['userstory'];
          this.userStoryId = res['userstory_id'];
          this.selectedProject = res['project'];
          this.testCaseIssues = [];
          this.testCaseKey = [];
          this.testCases = [];
          this.testScriptIssues = [];
          this.testScriptKey = [];
          this.testScripts = [];
          this.selectedLanguages = [];
          this.testScriptOutput = [];
          this.rcaOutput = [];
          this.status = [];
          this.showRca = [];
          this.bugId = [];
          this.bugKey = [];
          this.showOutput = [];
          this.isLoadingRca = [];
          this.isLoadingExecute = [];
          this.isShowCaseMsg = [];
          this.isShowScriptMsg = [];
          this.isLoadingScript = [];
          this.isDisableGenerateScript = [];
        }
      }
    });
  }

  getProjectData() {
    this.appService.getProjectData().subscribe((result: any) => {
      this.projects = result["response"];
    })
  }

  onProjectChange(event: any) {
    this.isDisable = false;
    this.selectedProject = event.value;
  }

  onDropDownChange(event: any, index: any) {
    this.isDisableGenerateScript.splice(index, 1, false);
    this.selectedLanguage = event.value;
  }

  jiraTestCase(testcase: any, index: any) {
    if (this.testCaseKey[index]) {
      this.isShowCaseMsg.splice(index, 1, true);
      const array = testcase['testcase'].split("Preconditions:")
      const obj = {
        "tc_id": testcase['tc_id'],
        "testcase": array[0] + "Preconditions: " + array[1],
      }
      this.appService.updateJira(obj, this.testCaseKey[index]).subscribe(() => {
        this.isShowCaseMsg.splice(index, 1, false);
      });
    } else {
      this.isShowCaseMsg.splice(index, 1, true);
      const array = testcase['testcase'].split("Preconditions:")
      const obj = {
        "tc_id": testcase['tc_id'],
        "summary": array[0]
      }
      this.appService.createJira(obj).subscribe((result: any) => {
        this.isShowCaseMsg.splice(index, 1, false);
        const issue = result;
        this.testCaseIssues.splice(index, 1, issue["issue"]);
        if (issue) {
          this.testCaseKey.splice(index, 1, issue["issue"].split("browse/")[1]);
        }
      });
    }
  }

  generateScript(testcase: any, index: any) {
    this.isDisableGenerateScript.splice(index, 1, true);
    this.isLoadingScript.splice(index, 1, true);
    this.appService.getAnswer({ "question": testcase['testcase'], "tc_id": testcase["tc_id"], "language": this.selectedLanguage, "project": this.selectedProject }, "testscripts").subscribe((res: any) => {
      const response = res;
      this.testScripts.splice(index, 1, response["answer"]);
      this.isLoadingScript.splice(index, 1, false);
    })
  }

  jiraTestScript(testcase: any, index: any) {
    if (this.testScriptKey[index]) {
      this.isShowScriptMsg.splice(index, 1, true);
      const obj = {
        "jira_id": this.testScriptKey[index],
        "tc_id": this.testCases[index]['tc_id'],
        "testscript": this.testScripts[index]
      }
      this.appService.updateChildJira(obj).subscribe(result => {
        this.isShowScriptMsg.splice(index, 1, false);
      });
    } else {
      this.isShowScriptMsg.splice(index, 1, true);
      if (this.testCaseIssues[index]) {
        const parentKey = this.testCaseIssues[index].split("browse/")[1];
        const array = testcase['testcase'].split("Preconditions:")
        const obj = {
          "parentkey": parentKey,
          "testcase_title": array[0],
          "tc_id": this.testCases[index]['tc_id'],
          "testscript": this.testScripts[index]
        }
        this.appService.createChildJira(obj).subscribe((result: any) => {
          this.isShowScriptMsg.splice(index, 1, false);
          const issue = result;
          this.testScriptIssues.splice(index, 1, issue["issue"]);
          if (issue) {
            this.testScriptKey.splice(index, 1, issue["issue"].split("browse/")[1]);
          }
        });
      }
    }
  }

  submit() {
    if (!this.selectedProject) {
      alert("Please select project")
    } else {
      this.isDisable = true;
      this.isLoading = true;
      const user = this.appService.getUser();
      this.appService.getAnswer({ "question": this.userStory, "user": user, "project": this.selectedProject, "userstory_id": this.userStoryId ? this.userStoryId : "" }, "testcases").subscribe(res => {
        this.testCases = res;
        if (this.testCases[0]['testcase'] == "Please upload the document before querying") {
          this.isDoc = false;
        } else {
          this.isLoading = false;
          this.isLoadingScript = [];
          for (var i = 1; i <= this.testCases.length; i++) {
            this.tabs.push("Test Case " + (i).toString());
            this.testCaseIssues.push("");
            this.testCaseKey.push("");
            this.testScripts.push("");
            this.testScriptIssues.push("");
            this.testScriptKey.push("");
            this.bugId.push("");
            this.bugKey.push("");
            this.showRca.push(false);
            this.showOutput.push(false);
            this.isLoadingRca.push(false);
            this.isLoadingExecute.push(false);
            this.isShowCaseMsg.push(false);
            this.isShowScriptMsg.push(false);
            this.isLoadingScript.push(false);
            this.isDisableGenerateScript.push(true);
          }
        }
      })
    }
  }

  reset() {
    this.userStory = "";
    this.userStoryId = "";
    this.jiraId = "";
    this.isLoading = false;
    this.tabs = [];
    this.testCaseIssues = [];
    this.testCaseKey = [];
    this.testCases = [];
    this.testScriptIssues = [];
    this.testScriptKey = [];
    this.testScripts = [];
    this.selectedLanguage = "";
    this.selectedProject = "";
    this.selectedLanguages = [];
    this.testScriptOutput = [];
    this.rcaOutput = [];
    this.status = [];
    this.showRca = [];
    this.bugId = [];
    this.bugKey = [];
    this.showOutput = [];
    this.isLoadingRca = [];
    this.isLoadingExecute = [];
    this.isShowCaseMsg = [];
    this.isShowScriptMsg = [];
    this.isLoadingScript = [];
    this.isDisableGenerateScript = [];
  }

  closeTab(index: number) {
    this.tabs.splice(index, 1);
    const tc_id = this.testCases[index]["tc_id"];
    this.appService.deleteTestCase(tc_id).subscribe(() => {
      this.tabs = [];
      this.testCases.splice(index, 1);
      for (var i = 0; i < this.testCases.length; i++) {
        this.tabs.push("Test Case " + (i + 1).toString())
      }
      this.testCaseIssues.splice(index, 1, "");
      this.testCaseKey.splice(index, 1, "");
      this.testScripts.splice(index, 1, "");
      this.testScriptIssues.splice(index, 1, "");
      this.testScriptKey.splice(index, 1, "");
      this.selectedLanguages.splice(index, 1, "");
      this.isShowCaseMsg.splice(index, 1, false);
      this.isShowScriptMsg.splice(index, 1, false);
      this.isDisableGenerateScript.splice(index, 1, false);
      this.testScriptOutput.splice(index, 1, "");
    });
  }

  execute(index: any) {
    this.status[index] = "";
    this.bugId[index] = "";
    this.bugKey[index] = "";
    this.rcaOutput[index] = "";
    this.testScriptOutput[index] = "";
    this.showRca[index] = false;
    this.isLoadingRca[index] = false;
    this.showOutput.splice(index, 1, true);
    this.isLoadingExecute.splice(index, 1, true);
    const obj = {
      "project": this.selectedProject,
      "script_content": this.testScripts[index],
      "tc_jira": this.testCaseKey[index],
      "tc_issue": this.testCaseIssues[index],
      "ts_jira_key": this.testScriptKey[index]
    }
    this.appService.execute(obj).subscribe((res: any) => {
      const output = res["output"];
      const status = res['status'].toUpperCase()
      const bugId = res["bug_id"];
      if (bugId) {
        this.bugId.splice(index, 1, bugId);
        this.bugKey.splice(index, 1, bugId.split('browse/')[1])
      }
      this.testScriptOutput[index] = output;
      this.status[index] = status;
      this.isLoadingExecute.splice(index, 1, false);
    })
  }

  rca(index: any) {
    this.showRca.splice(index, 1, true);
    this.isLoadingRca.splice(index, 1, true);
    const obj = {
      "script_content": this.testScripts[index],
      "output": this.testScriptOutput[index],
      "testcase": this.testCases[index]["testcase"],
      "project": this.selectedProject,
      "tc_jira": this.testCaseKey[index]
    }
    this.appService.rca(obj).subscribe((res: any) => {
      const solution = res['answer'];
      this.rcaOutput[index] = solution;
      this.isLoadingRca.splice(index, 1, false);
    })
  }
}
  */



import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { AppService } from '../../../app/app.service';

interface Tab {
    label: string;
    isNew?: boolean;
}

@Component({
    selector: 'app-test-case-management',
    templateUrl: './test-case-management.component.html',
    styleUrls: ['./test-case-management.component.scss']
})

export class TestCaseManagementComponent implements OnInit {
    tabIndex: any;
    isShowSideNav = true;
    isLoading = false;
    isDisable = true;
    selectedLanguage: any;
    userStory: any;
    projects: any;
    selectedProject: any;
    userStoryData: any;
    path: any;
    jiraId: any;
    solution: any;
    output: any;
    isReloadNeed = false;
    isDoc = true;
    userStoryId: any;
    languages = ["Python", "Java", "Python-selenium", "JavaScript"];

    showRca: boolean[] = [];
    showOutput: boolean[] = [];
    isLoadingRca: boolean[] = [];
    isLoadingExecute: boolean[] = [];
    isShowCaseMsg: boolean[] = [];
    isShowScriptMsg: boolean[] = [];
    isLoadingScript: boolean[] = [];
    isDisableGenerateScript: boolean[] = [];

    status: any[] = [];
    bugId: any[] = [];
    bugKey: any[] = [];
    tabs: Tab[] = []; // Changed to an array of Tab interface
    testCases: any[] = [];
    rcaOutput: any[] = [];
    testCaseKey: any[] = [];
    testScripts: any[] = [];
    testScriptKey: any[] = [];
    testCaseIssues: any[] = [];
    testScriptIssues: any[] = [];
    testScriptOutput: any[] = [];
    selectedLanguages: any[] = [];
    selectedTabIndex = 0; // To manage the selected tab
    newTabIndexCounter = 1;

    constructor(private appService: AppService, private route: ActivatedRoute, private router: Router) { }

    ngOnInit() {
        this.getProjectData();
        this.appService.sideNavData.subscribe(res => {
            if (res === "") {
                this.isShowSideNav = true;
            }
            if (res === true) {
                this.isShowSideNav = true;
            } else if (res === false) {
                this.isShowSideNav = false;
            }
        });
        this.route.queryParams.subscribe(params => {
            this.path = params['path'];
        });
        if (this.path) {
            this.isReloadNeed = true;
            this.getAllDetails();
        } else {
            this.isReloadNeed = false;
            this.reset();
        }
        this.router.events.subscribe(event => {
            if (event instanceof NavigationEnd) {
                if (event.urlAfterRedirects.endsWith('/testCaseManagement') && this.isReloadNeed) {
                    this.isReloadNeed = false;
                    this.ngOnInit();
                }
            }
        });
    }

    getAllDetails() {
        this.appService.userStoryData.subscribe(res => {
            if (res) {
                if (res['isData']) {
                    this.userStory = res['userstory'];
                    this.userStoryId = res['userstory_id'];
                    this.isLoadingScript = [];
                    this.userStoryData = res['data']['response'];
                    this.jiraId = res['jiraid'];
                    this.selectedProject = this.userStoryData[0]['project'];
                    this.resetTabRelatedData();
                    for (let i = 0; i < this.userStoryData.length; i++) {
                        this.addExistingTab(this.userStoryData[i], i);
                    }
                } else if (!res['isData']) {
                    this.isDisable = false;
                    this.jiraId = res['jiraid'];
                    this.userStory = res['userstory'];
                    this.userStoryId = res['userstory_id'];
                    this.selectedProject = res['project'];
                    this.resetTabRelatedData();
                }
            }
        });
    }

    addExistingTab(data: any, index: number) {
        this.tabs.push({ label: "Test Case " + (index + 1).toString() });
        const testcase = {
            tc_id: data["_id"],
            testcase: data["testcase"]
        };
        this.testCases.push(testcase);
        this.testCaseIssues.push(data['tc_jira']);
        this.testCaseKey.push(data['tc_jira'] ? data['tc_jira'].split("browse/")[1] : '');
        this.testScripts.push(data['testscript'] ? data['testscript'] : "");
        this.testScriptIssues.push(data['ts_jira']);
        this.testScriptKey.push(data['ts_jira'] ? data['ts_jira'].split("browse/")[1] : '');
        this.selectedLanguages.push(data['language']);
        this.testScriptOutput.push(data['testScriptOutput']);
        this.status.push(data['testScriptStatus'] ? data['testScriptStatus'].toUpperCase() : data['testScriptStatus']);
        this.rcaOutput.push(data['rcaOutput'] ? data['rcaOutput'] : "");
        this.showRca.push(!!data['rcaOutput']);
        this.showOutput.push(!!data['testScriptOutput']);
        this.bugId.push(data['bug_id'] ? data['bug_id'] : "");
        this.bugKey.push(data['bug_id'] ? data['bug_id'].split("browse/")[1] : "");
        this.isLoadingRca.push(false);
        this.isLoadingExecute.push(false);
        this.isShowCaseMsg.push(false);
        this.isShowScriptMsg.push(false);
        this.isLoadingScript.push(false);
        this.isDisableGenerateScript.push(!!data['testscript']);
    }

    getProjectData() {
        this.appService.getProjectData().subscribe((result: any) => {
            this.projects = result["response"];
        })
    }

    onProjectChange(event: any) {
        this.isDisable = false;
        this.selectedProject = event.value;
    }

    onDropDownChange(event: any, index: any) {
        this.isDisableGenerateScript.splice(index, 1, false);
        this.selectedLanguage = event.value;
    }

    jiraTestCase(testcase: any, index: any) {
        if (this.testCaseKey[index]) {
            this.isShowCaseMsg.splice(index, 1, true);
            const array = testcase['testcase'].split("Preconditions:");
            const obj = {
                "tc_id": testcase['tc_id'],
                "testcase": array[0] + "Preconditions: " + array[1],
            };
            this.appService.updateJira(obj, this.testCaseKey[index]).subscribe(() => {
                this.isShowCaseMsg.splice(index, 1, false);
            });
        } else {
            this.isShowCaseMsg.splice(index, 1, true);
            const array = testcase['testcase'].split("Preconditions:");
            const obj = {
                "tc_id": testcase['tc_id'],
                "summary": array[0]
            };
            this.appService.createJira(obj).subscribe((result: any) => {
                this.isShowCaseMsg.splice(index, 1, false);
                const issue = result;
                this.testCaseIssues[index] = issue["issue"];
                if (issue) {
                    this.testCaseKey[index] = issue["issue"].split("browse/")[1];
                }
            });
        }
    }

    generateScript(testcase: any, index: any) {
        this.isDisableGenerateScript[index] = true;
        this.isLoadingScript[index] = true;
        this.appService.getAnswer({ "question": testcase['testcase'], "tc_id": testcase["tc_id"], "language": this.selectedLanguage, "project": this.selectedProject }, "testscripts").subscribe((res: any) => {
            const response = res;
            this.testScripts[index] = response["answer"];
            this.isLoadingScript[index] = false;
        })
    }

    jiraTestScript(testcase: any, index: any) {
        if (this.testScriptKey[index]) {
            this.isShowScriptMsg[index] = true;
            const obj = {
                "jira_id": this.testScriptKey[index],
                "tc_id": this.testCases[index]['tc_id'],
                "testscript": this.testScripts[index]
            };
            this.appService.updateChildJira(obj).subscribe(() => {
                this.isShowScriptMsg[index] = false;
            });
        } else {
            this.isShowScriptMsg[index] = true;
            if (this.testCaseIssues[index]) {
                const parentKey = this.testCaseIssues[index].split("browse/")[1];
                const array = testcase['testcase'].split("Preconditions:");
                const obj = {
                    "parentkey": parentKey,
                    "testcase_title": array[0],
                    "tc_id": this.testCases[index]['tc_id'],
                    "testscript": this.testScripts[index]
                };
                this.appService.createChildJira(obj).subscribe((result: any) => {
                    this.isShowScriptMsg[index] = false;
                    const issue = result;
                    this.testScriptIssues[index] = issue["issue"];
                    if (issue) {
                        this.testScriptKey[index] = issue["issue"].split("browse/")[1];
                    }
                });
            }
        }
    }

    submit() {
        if (!this.selectedProject) {
            alert("Please select project");
            return;
        }
        this.isDisable = true;
        this.isLoading = true; 
        const user = this.appService.getUser();
        this.appService.getAnswer({ "question": this.userStory, "user": user, "project": this.selectedProject, "userstory_id": this.userStoryId ? this.userStoryId : "" }, "testcases").subscribe(res => {
            this.isLoading = false;
            if (Array.isArray(res) && res.length > 0 && res[0]['testcase'] === "Please upload the document before querying") {
                this.isDoc = false;
                this.resetTabRelatedData();
            } else if (Array.isArray(res)) {
                this.isDoc = true;
                this.resetTabRelatedData();
                for (let i = 0; i < res.length; i++) {
                    this.addNewlyGeneratedTab(res[i], i);
                }
            } else {
                this.isDoc = true;
                this.resetTabRelatedData();
            }
        });
    }

    addNewlyGeneratedTab(testCaseData: any, index: number) {
        this.tabs.push({ label: `Test Case ${this.tabs.filter(t => !t.isNew).length + 1}` });
        this.testCases.push({ tc_id: testCaseData._id, testcase: testCaseData.testcase });
        this.testCaseIssues.push("");
        this.testCaseKey.push("");
        this.testScripts.push("");
        this.testScriptIssues.push("");
        this.testScriptKey.push("");
        this.bugId.push("");
        this.bugKey.push("");
        this.showRca.push(false);
        this.showOutput.push(false);
        this.isLoadingRca.push(false);
        this.isLoadingExecute.push(false);
        this.isShowCaseMsg.push(false);
        this.isShowScriptMsg.push(false);
        this.isLoadingScript.push(false);
        this.isDisableGenerateScript.push(true);
    }

    addNewTab() {
        this.tabs.push({ label: `New Test Case ${this.newTabIndexCounter++}`, isNew: true });
        this.testCases.push({ tc_id: null, testcase: "" });
        this.testCaseIssues.push("");
        this.testCaseKey.push("");
        this.testScripts.push("");
        this.testScriptIssues.push("");
        this.testScriptKey.push("");
        this.bugId.push("");
        this.bugKey.push("");
        this.showRca.push(false);
        this.showOutput.push(false);
        this.isLoadingRca.push(false);
        this.isLoadingExecute.push(false);
        this.isShowCaseMsg.push(false);
        this.isShowScriptMsg.push(false);
        this.isLoadingScript.push(false);
        this.isDisableGenerateScript.push(true);
        this.selectedTabIndex = this.tabs.length - 1; // Select the new tab
    }

    reset() {
        this.userStory = "";
        this.userStoryId = "";
        this.jiraId = "";
        this.isLoading = false;
        this.resetTabRelatedData();
    }

    resetTabRelatedData() {
        this.tabs = [];
        this.testCaseIssues = [];
        this.testCaseKey = [];
        this.testCases = [];
        this.testScriptIssues = [];
        this.testScriptKey = [];
        this.testScripts = [];
        this.selectedLanguage = "";
        this.selectedLanguages = [];
        this.testScriptOutput = [];
        this.rcaOutput = [];
        this.status = [];
        this.showRca = [];
        this.bugId = [];
        this.bugKey = [];
        this.showOutput = [];
        this.isLoadingRca = [];
        this.isLoadingExecute = [];
        this.isShowCaseMsg = [];
        this.isShowScriptMsg = [];
        this.isLoadingScript = [];
        this.isDisableGenerateScript = [];
        this.newTabIndexCounter = 1;
    }

    closeTab(index: number, event: MouseEvent) {
        event.stopPropagation(); // Prevent tab selection change

        const tabToRemove = this.tabs[index];
        if (!tabToRemove.isNew && this.testCases[index]?.tc_id) {
            const tc_id = this.testCases[index]["tc_id"];
            this.appService.deleteTestCase(tc_id).subscribe(() => {
                this.removeTabData(index);
            });
        } else {
            this.removeTabData(index);
        }
    }

    removeTabData(index: number) {
      this.tabs.splice(index, 1);
      this.testCases.splice(index, 1);
      this.testCaseIssues.splice(index, 1);
      this.testCaseKey.splice(index, 1);
      this.testScripts.splice(index, 1);
      this.testScriptIssues.splice(index, 1);
      this.testScriptKey.splice(index, 1);
      this.selectedLanguages.splice(index, 1);
      this.isShowCaseMsg.splice(index, 1);
      this.isShowScriptMsg.splice(index, 1);
      this.isDisableGenerateScript.splice(index, 1);
      this.testScriptOutput.splice(index, 1);
      this.status.splice(index, 1);
      this.rcaOutput.splice(index, 1);
      this.showRca.splice(index, 1);
      this.showOutput.splice(index, 1);
      this.bugId.splice(index, 1);
      this.bugKey.splice(index, 1);
      this.isLoadingRca.splice(index, 1);
      this.isLoadingExecute.splice(index, 1);
      this.isLoadingScript.splice(index, 1);

    //   if (this.selectedTabIndex >= index && this.tabs.length > 0) {
    //     this.selectedTabIndex = Math.min(this.selectedTabIndex, this.tabs.length - 1);
    //   } else if (index < this.selectedTabIndex) {
    //     // Closed a tab before the currently selected one, adjust selected index
    //     this.selectedTabIndex--;
    // } else if (this.tabs.length === 0) {
    //     this.selectedTabIndex = 0;
    // }

    if (this.tabs.length > 0) {
      if (index === this.selectedTabIndex) {
        const newIndex = Math.min(index, this.tabs.length - 1);
        this.selectedTabIndex = Math.max(0, newIndex);
    } else if (index < this.selectedTabIndex) {
        this.selectedTabIndex--;
    }
  } else {
      this.selectedTabIndex = 0;
  }
  }

    execute(index: any) {
        this.status[index] = "";
        this.bugId[index] = "";
        this.bugKey[index] = "";
        this.rcaOutput[index] = "";
        this.testScriptOutput[index] = "";
        this.showRca[index] = false;
        this.isLoadingRca[index] = false;
        this.showOutput[index] = true;
        this.isLoadingExecute[index] = true;
        const obj = {
            "project": this.selectedProject,
            "script_content": this.testScripts[index],
            "tc_jira": this.testCaseKey[index],
            "tc_issue": this.testCaseIssues[index],
            "ts_jira_key": this.testScriptKey[index]
        };
        this.appService.execute(obj).subscribe((res: any) => {
            const output = res["output"];
            const status = res['status'] ? res['status'].toUpperCase() : 'not executed';
            const bugId = res["bug_id"];
            if (bugId) {
                this.bugId[index] = bugId;
                this.bugKey[index] = bugId.split('browse/')[1];
            } else {
                this.bugId[index] = "";
                this.bugKey[index] = "";
            }
            this.testScriptOutput[index] = output;
            this.status[index] = status;
            this.isLoadingExecute[index] = false;
        });
    }

    rca(index: any) {
        this.showRca[index] = true;
        this.isLoadingRca[index] = true;
        const obj = {
            "script_content": this.testScripts[index],
            "output": this.testScriptOutput[index],
            "testcase": this.testCases[index]["testcase"],
            "project": this.selectedProject,
            "tc_jira": this.testCaseKey[index]
        };
        this.appService.rca(obj).subscribe((res: any) => {
            const solution = res['answer'];
            this.rcaOutput[index] = solution;
            this.isLoadingRca[index] = false;
        });
    }
}