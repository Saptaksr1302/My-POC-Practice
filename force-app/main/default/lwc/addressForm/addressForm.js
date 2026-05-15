import { api, LightningElement, track } from 'lwc';
import fetchAddressDetails from '@salesforce/apex/ContactPointAddressController.fetchAddressDetails';
import saveAddress from '@salesforce/apex/ContactPointAddressController.saveAddress';
import getAccountIdForUser from '@salesforce/apex/ContactPointAddressController.getAccountIdForUser';
import userId from '@salesforce/user/Id';
//import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { NavigationMixin } from 'lightning/navigation';

export default class AddressForm extends NavigationMixin(LightningElement) {

    recordId; // ID of the ContactPointAddress record for editing
    @track address = {
        name: '',
        street: '',
        city: '',
        state: '',
        postalCode: '',
        country: '',
        latitude: '',
        longitude: '',
        addressType: '',
    };
    accountId;
    @track addressTypeOptions = [
        {label: 'Billing', value: 'Billing'},
        {label: 'Shipping', value: 'Shipping'},
    ];
    @track modalTitle = '';
    @track showModal = false;
    @track modalMessage = '';

    connectedCallback() {
        const urlParams = new URL(window.location.href).searchParams;
        if (this.recordId = urlParams.get('addressId')) {
            this.fetchAddress();
        }
        this.fetchAccountId();
    }

    fetchAccountId(){
        getAccountIdForUser({userId: userId})
        .then(result => {
            console.log(result);
            this.accountId = result;
        })
        .catch(error => {
            console.error('Error in fetching accountId', error);
        })
    }

    handleInputChange(event) {
        const field = event.target.name;
        this.address[field] = event.target.value;
    }

    handleAddressTypeChange(event){
        this.address.addressType = event.detail.value;
    }

    async handleSave() {
        console.log('address', this.address);
        const addressToSave = {
            Id: this.recordId,
            Name: this.address.name,
            Street: this.address.street,
            City: this.address.city,
            State: this.address.state,
            PostalCode: this.address.postalCode,
            Country: this.address.country,
            Latitude__c: parseFloat(this.address.latitude),
            Longitude__c: parseFloat(this.address.longitude),
            AddressType: this.address.addressType,
        };

        try {
            const savedRecordId = await saveAddress({ address: addressToSave, accountId: this.accountId });
            console.log(addressToSave);
            if(addressToSave.Id != null){
                this.showModalDialog('Success', 'Address updated successfully!');
                // window.history.back();
            } else{
                this.showModalDialog('Success', 'Address saved successfully!');
                // window.history.back();
            }
            //this.showToast('Success', 'Address saved successfully!', 'success');
            this.dispatchEvent(new CustomEvent('save', { detail: savedRecordId }));
            console.log('savedRecordId', savedRecordId);
        } catch (error) {
            //this.showToast('Error', error.body.message, 'error');
            this.showModalDialog('Error', 'Error saving address: ' + error.body.message);
        }
    }

    async fetchAddress() {
        try {
            const result = await fetchAddressDetails({ recordId: this.recordId });
            console.log(result);
            this.address = {
                name: result.Name,
                street: result.Street,
                city: result.City,
                state: result.State,
                postalCode: result.PostalCode,
                country: result.Country,
                latitude: result.Latitude__c?.toString(),
                longitude: result.Longitude__c?.toString(),
                addressType: result.AddressType,
            };
        } catch (error) {
            //this.showToast('Error', error.body.message, 'error');
            this.showModalDialog('Error', 'Error in fetching address: ' + error.body.message);
        }
    }

    handleCancel() {
        if (window.history.length > 1) {
            window.history.back(); // Go back to the previous page in the browser history
        } else {
            // Navigate to a specific page if there's no history
            this[NavigationMixin.Navigate]({
                type: 'standard__webPage',
                attributes: {
                    url: 'https://ddl00000eh8lbuab-dev-ed.develop.my.site.com/CapricornB2BLWRStore/',
                },
            });
        }
    }

    showModalDialog(title, message) {
        this.modalTitle = title;
        this.modalMessage = message;
        this.showModal = true;
    }

    handleModalClose(){
        this.showModal = false;
        window.history.back();
    }

    // showToast(title, message, variant) {
    //     const evt = new ShowToastEvent({
    //     title,
    //     message,
    //     variant,
    //     });
    //     this.dispatchEvent(evt);
    // }

    navigateToRecord(recordId){
        const baseUrl = window.location.origin;
        const targetUrl = `${baseUrl}/CapricornB2BLWRStore/addressForm?addressId=${recordId}`;

        this[NavigationMixin.Navigate]({
            type: 'standard__webPage',
            attributes: {
                url: targetUrl
            }
        })
    }
}