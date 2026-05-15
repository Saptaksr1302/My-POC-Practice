import { LightningElement, track } from 'lwc';
import trackOrderDetails from '@salesforce/apex/OrderTrackingController.trackOrderDetails';

export default class OrderTrackingForm extends LightningElement {

    @track orderNumber = '';
    //@track orderStatus = '';
    //@track trackingList = [];
    @track errorMessage = '';
    @track orderDetails;
    @track trackingAvailable = false;

    handleInputChange(event) {
        this.orderNumber = event.target.value;
    }

    handleTrackOrder() {
        if (!this.orderNumber) {
            this.errorMessage = 'Please enter an Order Number';
            return;
        }

    trackOrderDetails({ orderNumber: this.orderNumber })
        .then(result => {
            // if (result.message) {
            //     this.errorMessage = result.message;
            //     this.orderStatus = '';
            //     this.trackingList = [];
            // } else {
            //     this.orderStatus = result.orderStatus;
            //     this.trackingList = result.trackingList || [];
            //     this.errorMessage = '';
            // }
            console.log(result);
            this.orderDetails = result;
            this.trackingAvailable = result.trackingList && result.trackingList.length > 0;
        })
        .catch(error => {
            console.log(error);
                this.errorMessage = 'Error fetching order details';
        });
    }
}