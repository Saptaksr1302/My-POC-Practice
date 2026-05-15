import { api, LightningElement } from 'lwc';

export default class ModalDialog extends LightningElement {

    @api title; // Title for the modal
    @api message; // Message to display in the modal

    handleClose() {
        const closeEvent = new CustomEvent('close');
        this.dispatchEvent(closeEvent);
    }
}