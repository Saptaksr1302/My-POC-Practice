public without sharing class ContactPointAddressController {
    @AuraEnabled(cacheable=true)
    public static ContactPointAddress fetchAddressDetails(Id recordId) {
        if (recordId == null) {
            throw new AuraHandledException('Record ID is required.');
        }
        ContactPointAddress cpa = [
            SELECT Id, Name, Street, City, State, PostalCode, Country, Longitude__c, Latitude__c, AddressType
            FROM ContactPointAddress
            WHERE Id = :recordId
            LIMIT 1
        ];
        return cpa;
    }

    @AuraEnabled
    public static Id getAccountIdForUser(Id userId) {

            // Query to fetch AccountId via the Contact relationship
            User currUser = [SELECT ContactId FROM User WHERE Id = :UserInfo.getUserId() LIMIT 1];
            
            Contact currContact = [SELECT AccountId FROM Contact WHERE Id = :currUser.ContactId LIMIT 1];
            
            return currContact.AccountId;
    }

    @AuraEnabled
    public static Id saveAddress(ContactPointAddress address, Id accountId) {
        if (address == null) {
            throw new AuraHandledException('Address details are required.');
        }

        try{
            if(address.Id == null){
                address.ParentId = accountId;
            }
            upsert address;
            return address.Id;
        }catch (Exception e) {
            throw new AuraHandledException('Error saving address: ' + e.getMessage());
        }
    }
}