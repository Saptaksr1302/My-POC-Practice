public without sharing class RelatedProductsController {
    @AuraEnabled(cacheable=true)
    public static List<ProductWrapper> getRelatedProducts(String productId, String productName) {

        List<ProductWrapper> relatedProductsList = new List<ProductWrapper>();

        Pricebook2 storePricebook = [ SELECT Id FROM Pricebook2 WHERE Name = :label.Pricebook_Name AND IsActive = true];

        // Query products that have a similar name but exclude the current product
        List<Product2> products = [
            SELECT Id, Name, StockKeepingUnit, ProductCode, 
            (SELECT UnitPrice FROM PricebookEntries WHERE Pricebook2Id = :storePricebook.Id LIMIT 1)
            FROM Product2
            WHERE Name LIKE :('%' + productName + '%') AND Id != :productId AND isActive = true
            LIMIT 10
        ];

        // Convert to wrapper class
        for (Product2 product : products) {
            relatedProductsList.add(new ProductWrapper(
                product.Id,
                product.Name,
                product.StockKeepingUnit,
                product.ProductCode,
                product.PricebookEntries.isEmpty() ? null : product.PricebookEntries[0].UnitPrice
            ));
        }

        return relatedProductsList;
    }

    public class ProductWrapper {
        @AuraEnabled public String id;
        @AuraEnabled public String name;
        @AuraEnabled public String sku;
        @AuraEnabled public String productCode;
        @AuraEnabled public Decimal price;

        public ProductWrapper(String id, String name, String sku, String productCode, Decimal price) {
            this.id = id;
            this.name = name;
            this.sku = sku;
            this.productCode = productCode;
            this.price = price;
        }
    }
}