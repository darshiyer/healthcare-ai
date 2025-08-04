import requests
import logging
from typing import Dict, Any, Optional
import json

class DrugInfoFetcher:
    def __init__(self):
        self.base_url = "https://api.fda.gov/drug"
        self.session = requests.Session()
    
    def get_drug_info(self, medicine_name: str) -> Dict[str, Any]:
        """Fetch drug information from OpenFDA API"""
        try:
            # Search for drug label information
            search_url = f"{self.base_url}/label.json"
            params = {
                "search": f"openfda.generic_name:{medicine_name.lower()}",
                "limit": 1
            }
            
            response = self.session.get(search_url, params=params)
            response.raise_for_status()
            
            data = response.json()
            
            if not data.get("results"):
                # Try alternative search
                params["search"] = f"openfda.brand_name:{medicine_name.lower()}"
                response = self.session.get(search_url, params=params)
                response.raise_for_status()
                data = response.json()
            
            if data.get("results"):
                drug_info = self._parse_drug_data(data["results"][0])
                return drug_info
            else:
                return self._get_default_drug_info(medicine_name)
                
        except requests.RequestException as e:
            logging.error(f"Error fetching drug info: {e}")
            return self._get_default_drug_info(medicine_name)
        except Exception as e:
            logging.error(f"Unexpected error in drug info fetch: {e}")
            return self._get_default_drug_info(medicine_name)
    
    def _parse_drug_data(self, drug_data: Dict[str, Any]) -> Dict[str, Any]:
        """Parse OpenFDA drug data into structured format"""
        try:
            # Extract relevant information
            openfda = drug_data.get("openfda", {})
            description = drug_data.get("description", [""])[0] if drug_data.get("description") else ""
            dosage_and_administration = drug_data.get("dosage_and_administration", [""])[0] if drug_data.get("dosage_and_administration") else ""
            warnings = drug_data.get("warnings", [""])[0] if drug_data.get("warnings") else ""
            adverse_reactions = drug_data.get("adverse_reactions", [""])[0] if drug_data.get("adverse_reactions") else ""
            
            return {
                "generic_name": openfda.get("generic_name", [""])[0] if openfda.get("generic_name") else "",
                "brand_name": openfda.get("brand_name", [""])[0] if openfda.get("brand_name") else "",
                "description": description,
                "dosage_and_administration": dosage_and_administration,
                "warnings": warnings,
                "adverse_reactions": adverse_reactions,
                "drug_class": openfda.get("pharm_class_cs", [""])[0] if openfda.get("pharm_class_cs") else "",
                "manufacturer": openfda.get("manufacturer_name", [""])[0] if openfda.get("manufacturer_name") else "",
                "active_ingredients": openfda.get("substance_name", [""])[0] if openfda.get("substance_name") else ""
            }
        except Exception as e:
            logging.error(f"Error parsing drug data: {e}")
            return self._get_default_drug_info("Unknown")
    
    def _get_default_drug_info(self, medicine_name: str) -> Dict[str, Any]:
        """Return default drug information when API fails"""
        return {
            "generic_name": medicine_name,
            "brand_name": medicine_name,
            "description": f"Information for {medicine_name} could not be retrieved. Please consult your healthcare provider for detailed information.",
            "dosage_and_administration": "Please follow your doctor's prescription instructions.",
            "warnings": "Consult your healthcare provider for warnings and precautions.",
            "adverse_reactions": "Contact your doctor if you experience any side effects.",
            "drug_class": "Unknown",
            "manufacturer": "Unknown",
            "active_ingredients": medicine_name
        }
    
    def search_drug_alternatives(self, medicine_name: str) -> list:
        """Search for alternative drug names"""
        try:
            search_url = f"{self.base_url}/label.json"
            params = {
                "search": f"openfda.generic_name:{medicine_name.lower()}",
                "limit": 5
            }
            
            response = self.session.get(search_url, params=params)
            response.raise_for_status()
            
            data = response.json()
            alternatives = []
            
            if data.get("results"):
                for result in data["results"]:
                    openfda = result.get("openfda", {})
                    generic_name = openfda.get("generic_name", [""])[0] if openfda.get("generic_name") else ""
                    brand_name = openfda.get("brand_name", [""])[0] if openfda.get("brand_name") else ""
                    
                    if generic_name and generic_name not in alternatives:
                        alternatives.append(generic_name)
                    if brand_name and brand_name not in alternatives:
                        alternatives.append(brand_name)
            
            return alternatives[:5]  # Return top 5 alternatives
            
        except Exception as e:
            logging.error(f"Error searching drug alternatives: {e}")
            return [] 