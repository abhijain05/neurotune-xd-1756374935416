sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/model/json/JSONModel",
	"sap/m/MessageToast"
], function(Controller, JSONModel, MessageToast) {
	"use strict";

	return Controller.extend("converted.starratingfeedbackview.controller.StarRatingFeedbackView", {
		onInit: function() {
			// Load mock data for the order table
			var oOrderModel = new JSONModel();
			oOrderModel.loadData("model/mockData/orders.json");
			this.getView().setModel(oOrderModel, "orders");
		},

		onSearch: function(oEvent) {
			// Get the search query from the input field
			var sQuery = oEvent.getSource().getValue();

			// Apply the filter to the table binding
			var oTable = this.getView().byId("ordersTable");
			var oBinding = oTable.getBinding("items");
			var aFilters = [];

			// Create filters to check if 'OrderID', 'Product', or 'Status' contains the search query
			if (sQuery && sQuery.length > 0) {
				aFilters.push(new sap.ui.model.Filter([
					new sap.ui.model.Filter("orderID", sap.ui.model.FilterOperator.Contains, sQuery),
					new sap.ui.model.Filter("product", sap.ui.model.FilterOperator.Contains, sQuery),
					new sap.ui.model.Filter("status", sap.ui.model.FilterOperator.Contains, sQuery)
				], false));
			}

			oBinding.filter(aFilters);
		},

		onFilterChange: function(oEvent) {
			// Get selected filter value
			var sFilterValue = oEvent.getSource().getSelectedKey();

			// Apply the filter to the table binding
			var oTable = this.getView().byId("ordersTable");
			var oBinding = oTable.getBinding("items");
			var aFilters = [];
			if (sFilterValue && sFilterValue.length > 0) {
				aFilters.push(new sap.ui.model.Filter("status", sap.ui.model.FilterOperator.EQ, sFilterValue));
			}
			oBinding.filter(aFilters);

		},

		// Function to export the table data to CSV
		onExportToCSV: function() {
			var oTable = this.getView().byId("ordersTable");
			var aData = oTable.getModel().getData();
			var sCsvContent = this._convertToCSV(aData);
			var oBlob = new Blob([sCsvContent], { type: "text/csv" });
			var sUrl = URL.createObjectURL(oBlob);
			var oLink = document.createElement("a");
			oLink.href = sUrl;
			oLink.download = "orders_export.csv";
			oLink.click();
			URL.revokeObjectURL(sUrl);
			MessageToast.show("CSV export complete.");
		},

		_convertToCSV: function(aData) {
			if (!aData || aData.length === 0) return "";
			let aHeaders = Object.keys(aData[0]);
			let sCsv = aHeaders.join(",") + "\n";
			aData.forEach(function(row) {
				let aValues = aHeaders.map(function(header) {
					return '"' + (row[header] || "").toString().replace(/"/g, '""') + '"';
				});
				sCsv += aValues.join(",") + "\n";
			});
			return sCsv;
		}
	});
});
