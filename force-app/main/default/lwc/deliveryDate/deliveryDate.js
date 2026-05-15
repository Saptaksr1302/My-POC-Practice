import { LightningElement, track, wire } from 'lwc';
import getOrderDetails from '@salesforce/apex/DeliveryDateController.getOrderDetails';
import saveDeliveryDetails from '@salesforce/apex/DeliveryDateController.saveDeliveryDetails';

export default class DeliveryDate extends LightningElement {

    @track orderId;
    @track deliveryDate;
    @track deliveryTime;
    minDate;
    orderSummaryId;
    @track showModal = false;
    @track modalMessage = '';

    timeOptions = [
        { label: 'Morning (8 AM - 12 PM)', value: 'Morning' },
        { label: 'Afternoon (12 PM - 4 PM)', value: 'Afternoon' },
        { label: 'Evening (4 PM - 8 PM)', value: 'Evening' }
    ];

    connectedCallback(){
        const today = new Date();
        this.minDate = today.toISOString().split('T')[0];

        this.getOrderSummaryId();

        if(this.orderSummaryId){
            this.fetchOrder();
        }
    }

    getOrderSummaryId() {
        const urlPath = window.location.pathname; // Get URL path
        const pathSegments = urlPath.split('/'); // Split into parts
        this.orderSummaryId = pathSegments[pathSegments.length - 1]; // Get last part as ID
    }

    // Fetch active order details
    fetchOrder() {
        getOrderDetails({ orderSummaryId: this.orderSummaryId })
            .then(order => {
                if (order) {
                    console.log(order);
                    this.orderId = order.Id;
                    this.deliveryDate = order.Preferred_Delivery_Date__c;
                    this.deliveryTime = order.Preferred_Delivery_Time__c;
                }
            })
            .catch(error => {
                console.error('Error fetching order by summary ID:', error);
            });
    }

    handleDateChange(event) {
        this.deliveryDate = event.target.value;
    }

    handleTimeChange(event) {
        this.deliveryTime = event.target.value;
    }

    handleSave() {
        if (!this.orderId) {
            //alert('Order not found. Please refresh the page.');
            this.showModalDialog('Error', 'Order not found. Please refresh the page:(');
            return;
        }

        if(this.deliveryDate < this.minDate){
            //alert('Delivery date cannot be in the past');
            this.showModalDialog('Error', 'Delivery date cannot be in the past!!');
            return;
        }

        saveDeliveryDetails({ orderId: this.orderId, deliveryDate: this.deliveryDate, deliveryTime: this.deliveryTime })
            .then(() => {
                //alert('Delivery details saved successfully!');
                this.showModalDialog('Success', 'Delivery details saved successfully:)');
            })
            .catch(error => {
                console.error('Error saving delivery details:', error);
            });
    }

    showModalDialog(title, message) {
        this.modalTitle = title;
        this.modalMessage = message;
        this.showModal = true;
    }

    handleModalClose(){
        this.showModal = false;
    }
}