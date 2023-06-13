import { Injectable } from "@nestjs/common";
import { OneSignalService } from "onesignal-api-client-nest";
import { NotificationBySegmentBuilder, IViewNotificationsInput } from 'onesignal-api-client-core';

@Injectable()
export class PushNotifications {
    constructor(
        private readonly oneSignalService: OneSignalService
    ) {}

    async viewNotifications() {
        const input: IViewNotificationsInput = {
            limit: 1,
            offset: 1,
            kind: 2
        }
        return await this.oneSignalService.viewNotifications(
            input
        );
    }

    async createNotification(message: string) {
        const input = new NotificationBySegmentBuilder()
            .setIncludedSegments([ 'Active Users', 'Inactive Users' ])
            .notification() // .email()
            .setContents({ en: message })
            .build();

        await this.oneSignalService.createNotification(input);
    }
}