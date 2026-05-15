public without sharing class ProductReviewController {
    @AuraEnabled
    public static List<Map<String, Object>> getReviews(Id productId) {
        try {
            // Fetch reviews for the specified product
            List<Product_Review__c> reviews = [
                SELECT Id, Rating__c, Comment__c, CreatedDate, CreatedBy.Name, Image_URL__c, Owner.Name
                FROM Product_Review__c
                WHERE ProductId__c = :productId
                ORDER BY CreatedDate DESC
            ];

            // Map to store reviews and their associated images
            List<Map<String, Object>> reviewList = new List<Map<String, Object>>();

            for (Product_Review__c review : reviews) {
                Map<String, Object> reviewMap = new Map<String, Object>();
                reviewMap.put('Id', review.Id);
                reviewMap.put('Rating__c', review.Rating__c);
                reviewMap.put('Comment__c', review.Comment__c);
                reviewMap.put('CreatedDate', review.CreatedDate);
                reviewMap.put('CreatedBy', review.CreatedBy.Name);
                // reviewMap.put('Owner', review.Owner.Name);

                if(review.Image_URL__c != null) {
                    String imageUrl = getImageUrl(review.Image_URL__c);
                    reviewMap.put('Image_URL__c', imageUrl);
                }

                reviewList.add(reviewMap);
            }

            return reviewList;
        } catch (Exception e) {
            throw new AuraHandledException('Error retrieving reviews: ' + e.getMessage());
        }
    }
    // public static List<Product_Review__c> getReviews(String productId) {
    //     return [
    //         SELECT Id, Rating__c, Comment__c, Image_URL__c
    //         FROM Product_Review__c
    //         WHERE ProductId__c = :productId
    //         ORDER BY CreatedDate DESC
    //     ];
    // }

    @AuraEnabled
    public static String addReview(String productId, Decimal rating, String comment, String imageUrl) {

        if (rating < 1 || rating > 5) {
            throw new AuraHandledException('Rating must be between 1 and 5.');
        }

        try {
            Product_Review__c newReview = new Product_Review__c(
                ProductId__c = productId,
                Rating__c = rating,
                Comment__c = comment,
                Image_URL__c = imageUrl
            );
            insert newReview;
            return 'Success';
        } catch (Exception e) {
            throw new AuraHandledException('Error saving review: ' + e.getMessage());
        }
    }
    // public static String addReview(String productId, Decimal rating, String comment, String imageUrl) {
    //     try {
    //         Product_Review__c review = new Product_Review__c(
    //             ProductId__c = productId,
    //             Rating__c = rating,
    //             Comment__c = comment,
    //             Image_URL__c = imageUrl
    //         );
    //         insert review;
    //         return 'Success';
    //     } catch (Exception ex) {
    //         throw new AuraHandledException('Error saving review: ' + ex.getMessage());
    //     }
    // }

    public static String getImageUrl(String documentId){
        ContentVersion contentVersion = [SELECT Id, ContentDocumentId, Title, PathOnClient FROM ContentVersion WHERE ContentDocumentId = :documentId LIMIT 1];
    
        String imageUrl = '/sfc/servlet.shepherd/version/download/'+ contentVersion.Id;
        return imageUrl;
    }
}