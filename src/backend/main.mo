import Map "mo:core/Map";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  module Product {
    public func compare(p1 : Product, p2 : Product) : Order.Order {
      Text.compare(p1.productCode, p2.productCode);
    };
  };

  module VerificationAttempt {
    public func compare(a1 : VerificationAttempt, a2 : VerificationAttempt) : Order.Order {
      if (a2.timestamp > a1.timestamp) { #greater } else { #less };
    };
  };

  type Product = {
    name : Text;
    brand : Text;
    category : Text;
    description : Text;
    serialNumber : Text;
    productCode : Text;
    isActive : Bool;
    registeredAt : Time.Time;
  };

  type VerificationAttempt = {
    productCode : Text;
    serialNumber : Text;
    result : VerificationResult;
    timestamp : Time.Time;
  };

  type VerificationResult = {
    #authentic : Product;
    #inactive : Product;
    #notFound;
  };

  type PublicVerificationResult = {
    #authentic : {
      name : Text;
      brand : Text;
      category : Text;
      description : Text;
      registeredAt : Time.Time;
    };
    #inactive : {
      name : Text;
      brand : Text;
      category : Text;
      description : Text;
      registeredAt : Time.Time;
    };
    #notFound;
  };

  public type UserProfile = {
    name : Text;
  };

  let products = Map.empty<Text, Product>();
  let verificationHistory = Map.empty<Text, VerificationAttempt>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  var productCounter : Nat = 0;

  public shared ({ caller }) func registerProduct(name : Text, brand : Text, category : Text, description : Text, serialNumber : Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can register products");
    };

    let registeredAt = Time.now();
    productCounter += 1;
    let productCode = "PROD-" # productCounter.toText();

    let product : Product = {
      name;
      brand;
      category;
      description;
      serialNumber;
      productCode;
      isActive = true;
      registeredAt;
    };

    products.add(productCode, product);
    productCode;
  };

  public shared ({ caller }) func verifyProduct(productCode : ?Text, serialNumber : ?Text) : async PublicVerificationResult {
    let now = Time.now();
    var result : PublicVerificationResult = #notFound;
    var foundProductCode : Text = "";

    switch (productCode, serialNumber) {
      case (?code, _) {
        foundProductCode := code;
        switch (products.get(code)) {
          case (?product) {
            result := if (product.isActive) {
              #authentic({
                name = product.name;
                brand = product.brand;
                category = product.category;
                description = product.description;
                registeredAt = product.registeredAt;
              });
            } else {
              #inactive({
                name = product.name;
                brand = product.brand;
                category = product.category;
                description = product.description;
                registeredAt = product.registeredAt;
              });
            };
          };
          case (null) { () };
        };
      };
      case (null, ?serial) {
        let iter = products.values();
        switch (iter.find(func(p) { p.serialNumber == serial })) {
          case (?product) {
            foundProductCode := product.productCode;
            result := if (product.isActive) {
              #authentic({
                name = product.name;
                brand = product.brand;
                category = product.category;
                description = product.description;
                registeredAt = product.registeredAt;
              });
            } else {
              #inactive({
                name = product.name;
                brand = product.brand;
                category = product.category;
                description = product.description;
                registeredAt = product.registeredAt;
              });
            };
          };
          case (null) { () };
        };
      };
      case (null, null) { () };
    };

    let internalResult : VerificationResult = switch (result) {
      case (#authentic(_)) {
        switch (products.get(foundProductCode)) {
          case (?p) { #authentic(p) };
          case (null) { #notFound };
        };
      };
      case (#inactive(_)) {
        switch (products.get(foundProductCode)) {
          case (?p) { #inactive(p) };
          case (null) { #notFound };
        };
      };
      case (#notFound) { #notFound };
    };

    let attempt : VerificationAttempt = {
      productCode = foundProductCode;
      serialNumber = switch (serialNumber) { case (?serial) { serial }; case (null) { "" } };
      result = internalResult;
      timestamp = now;
    };
    verificationHistory.add(now.toText(), attempt);

    result;
  };

  public query ({ caller }) func getAllProducts() : async [Product] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all products");
    };
    products.values().toArray().sort();
  };

  public shared ({ caller }) func setProductActiveStatus(productCode : Text, isActive : Bool) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Admin access required");
    };

    switch (products.get(productCode)) {
      case (?product) {
        let updatedProduct : Product = { product with isActive };
        products.add(productCode, updatedProduct);
      };
      case (null) { Runtime.trap("Product not found") };
    };
  };

  public query ({ caller }) func getVerificationHistory(limit : ?Nat) : async [VerificationAttempt] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view verification history");
    };
    let records = verificationHistory.values().toArray().sort();
    let limitVal = switch (limit) {
      case (null) { records.size() };
      case (?l) { if (l > records.size()) { records.size() } else { l } };
    };
    records.sliceToArray(0, limitVal);
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };
};
