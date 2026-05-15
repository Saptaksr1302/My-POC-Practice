import { LightningElement, api, track, wire } from 'lwc';
import { CurrentPageReference } from 'lightning/navigation';
import getRelatedProducts from '@salesforce/apex/RelatedProductsController.getRelatedProducts';
import './relatedProductCarousel.css';

export default class RelatedProductCarousel extends LightningElement {

    productId;
    @track relatedProducts = [];
    @track error;
    @track currentIndex = 0;
    @track trackStyle = '';

    @wire(CurrentPageReference)
    getPageParams(pageRef) {
        if (pageRef && pageRef.state) {
            const fullUrl = window.location.href; // Get full URL
            this.extractProductDetails(fullUrl);
        }
    }

    extractProductDetails(url) {
        const urlParts = url.split('/'); // Split URL by "/"
        const productIndex = urlParts.indexOf('product'); // Find "product" in URL

        if (productIndex !== -1 && urlParts.length > productIndex + 2) {
            const productName = decodeURIComponent(urlParts[productIndex + 1]); // Extract full product name
            this.productId = decodeURIComponent(urlParts[productIndex + 2]); // Extract Product ID

            // Extract only the last word from the product name
            const nameParts = productName.split('-'); // Split by "-"
            this.lastWord = nameParts[nameParts.length - 1]; // Get the last word

            this.fetchRelatedProducts();
        }
    }

    fetchRelatedProducts() {
        if (this.productId) {
            getRelatedProducts({ productId: this.productId, productName: this.lastWord })
                .then((data) => {
                    console.log(data);
                    this.relatedProducts = data.map(product => ({
                        ...product,
                        description: `Product Code: ${product.productCode} | SKU#: ${product.sku} | Price: ₹ ${product.price}`
                    }));
                    this.error = undefined;
                    if(this.relatedProducts.length > 1){
                        this.startAutoSlide();
                    }
                })
                .catch((error) => {
                    this.error = error;
                    this.relatedProducts = [];
                });
        }
    }

    handlePrev() {
        if (this.currentIndex > 0) {
            this.currentIndex --;
        } else{
            this.currentIndex = this.relatedProducts.length - 1;
        }

        this.updateTrackStyle();
    }

    updateTrackStyle(){
        const itemWidth = 100; // Percentage width of a single carousel item
        this.trackStyle = `transform: translateX(-${this.currentIndex * itemWidth}%);`;
    }

    handleNext() {
        if (this.currentIndex < this.relatedProducts.length - 1) {
            this.currentIndex ++;
        } else{
            this.currentIndex = 0;
        }

        this.updateTrackStyle();
    }

    startAutoSlide(){
        this.autoslide = setInterval(() => {
            this.handleNext();
        }, 5000);
    }

    // connectedCallback() {
       
    // }

    // disconnectedCallback(){
    //     clearInterval(this.autoslide);
    // }

    handleViewProduct(event){
        const productId = event.currentTarget.dataset.id;
        console.log(productId);
        const productName = event.currentTarget.dataset.name;
        console.log(productName);
        const targetUrl = `https://ddl00000eh8lbuab-dev-ed.develop.my.site.com/CapricornB2BLWRStore/product/${productName}/${productId}`;

        if(productId && productName){
            window.location.href = targetUrl;
        }
    }
}