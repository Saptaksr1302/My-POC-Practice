import { LightningElement, track, api, wire } from 'lwc';
import getReviews from '@salesforce/apex/ProductReviewController.getReviews';
import addReview from '@salesforce/apex/ProductReviewController.addReview';
import RATING_STAR from '@salesforce/resourceUrl/Empty_Star';
import SELECTED_STAR from '@salesforce/resourceUrl/Selected_Star';
import './productReview.css';

export default class CustomerReviewRating extends LightningElement {
    
    @track reviews = [];
    productId; // To store the product ID dynamically
    selectedRating = 0; // Selected star rating
    //fileData = null; // File data for image upload
    //uploadedImage = null;
    @track imageUrl = '';
    @track showModal = false;
    @track modalMessage = '';

    ratingStar = RATING_STAR;
    selectedStar = SELECTED_STAR;

    // Stars data for rendering dynamic classes in the rating input
    get starsData() {
        return Array.from({ length: 5 }, (_, index) => ({
            value: index + 1,
            imageUrl: index < this.selectedRating ? this.selectedStar : this.ratingStar,
        }));
    }

    get acceptedFormats(){
        return ['.png', '.jpg', '.jpeg', '.webp', '.jfif', '.gif'];
    }

    connectedCallback() {
        this.productId = this.getProductIdFromUrl();
        console.log('Product Id: ', this.productId);
        if (this.productId) {
            this.loadReviews();
        }
    }

    getProductIdFromUrl() {
        const url = window.location.href;
        const match = url.match(/\/product\/.+\/([^/]+)/);
        return match ? match[1] : null;
    }

    loadReviews() {
        if(!this.productId){
            return;
        }
        getReviews({ productId: this.productId })
            .then((data) => {
                console.log(data);
                // this.reviews = data;
                this.reviews = data.map((review) => ({
                    id: review.Id,
                    rating: review.Rating__c,
                    comment: review.Comment__c,
                    image: review.Image_URL__c,
                    createdBy: review.CreatedBy,
                    createdDate: review.CreatedDate,
                    stars: this.createStarsArray(review.Rating__c), // Prepare stars for rendering
                }));
            })
            .catch((error) => console.error('Error fetching reviews:', error));
    }

    createStarsArray(rating) {
        return Array.from({ length: rating });
    }

    handleStarClick(event) {
        this.selectedRating = parseInt(event.target.dataset.value, 10);
    }

    handleFileChange(event) {
        const uploadedFiles = event.detail.files;
        if (uploadedFiles.length > 0) {
            this.imageUrl = uploadedFiles[0].documentId;
        }
        // const file = event.target.files[0];
        // if (file) {
        //     const reader = new FileReader();
        //     reader.onload = () => {
        //         this.uploadedImage = reader.result;
        //     };
        //     reader.readAsDataURL(file);
        // }
    }

    async handleSubmit(event) {
        event.preventDefault();
        const comment = this.template.querySelector('textarea').value;

        if(this.selectedRating && comment){
            try {
                const result = await addReview({
                    productId: this.productId,
                    rating: this.selectedRating,
                    comment,
                    imageUrl: this.imageUrl,
                });
    
                console.log(result);
    
                if (result === 'Success') {
                    console.log('Review submitted successfully');
                    this.showModalDialog('Success', 'Review submitted successfully!');
                    this.loadReviews(); // Refresh reviews after submission
                    this.resetForm();
                }
            } catch (error) {
                this.showModalDialog('Error', 'Error in submitting review: '+error.body.message);
                console.error('Error submitting review:', error);
            }
        }
    }

    resetForm() {
        this.selectedRating = 0;
        this.fileData = null;
        //this.uploadedImage = null;
        this.template.querySelector('form').reset();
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
