import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AppService } from '../../app.service';

@Component({
  selector: 'app-ticket-detail',
  templateUrl: './ticket-detail.component.html',
  styleUrl: './ticket-detail.component.scss'
})
export class TicketDetailComponent implements OnInit {
  jiraId: string | null = null;
  ticketDetails: any;

  constructor(private route: ActivatedRoute, private appService: AppService) { }

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      this.jiraId = params.get('jiraid');
      // if (this.jiraId) {
      //   // Call your service to get the detailed ticket data
      //   this.appService.getTicketDetails(this.jiraId).subscribe(
      //     (data: any) => {
      //       this.ticketDetails = data; // Assign the fetched data to ticketDetails
      //     },
      //     error => {
      //       console.error('Error fetching ticket details:', error);
      //       // Handle error, e.g., show a message to the user
      //     }
      //   );
      // }
    });
  }
}
