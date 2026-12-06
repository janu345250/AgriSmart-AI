import math
import heapq
import json

class AStarRouteFinder:
    """
    Genuine A* (A-Star) Search Algorithm implementation for agricultural routing.
    Formula: f(n) = g(n) + h(n)
    where:
      g(n) = actual cost (road distance in km) traversed from start node to node n
      h(n) = heuristic estimate (Haversine straight-line distance in km) from node n to destination
      f(n) = total estimated cost through node n
    """

    def __init__(self):
        # Nodes representing agricultural hubs, villages, mandals, markets, labs, and service centers
        # Coordinates centered around major agrarian belts (e.g. Telangana / Andhra Pradesh / Maharashtra agrarian corridor)
        self.nodes = {
            # Starting Farmer Villages
            "v_ramapuram": {
                "name": "Ramapuram Village",
                "type": "village",
                "lat": 17.2500,
                "lon": 78.3500,
                "district": "Rangareddy",
                "details": "Farming hub with 850+ acres paddy & cotton fields"
            },
            "v_kothapet": {
                "name": "Kothapet Rural Hamlet",
                "type": "village",
                "lat": 17.2950,
                "lon": 78.4100,
                "district": "Rangareddy",
                "details": "Paddy & vegetable farming cluster"
            },
            "v_shamshabad_rural": {
                "name": "Shamshabad Rural Settlement",
                "type": "village",
                "lat": 17.2300,
                "lon": 78.4300,
                "district": "Rangareddy",
                "details": "Fruit orchards & commercial floriculture"
            },
            "v_choutuppal_rural": {
                "name": "Choutuppal Agri Colony",
                "type": "village",
                "lat": 17.3100,
                "lon": 78.8900,
                "district": "Yadadri",
                "details": "Millets, pulses, and dryland farming"
            },
            "v_shadnagar_rural": {
                "name": "Shadnagar Farmlands",
                "type": "village",
                "lat": 17.0700,
                "lon": 78.2100,
                "district": "Rangareddy",
                "details": "Cotton, groundnut, and chili tracts"
            },
            "v_medchal_fields": {
                "name": "Medchal Green Belt",
                "type": "village",
                "lat": 17.6300,
                "lon": 78.4800,
                "district": "Medchal",
                "details": "Greenhouse vegetables & polyhouse nursery"
            },

            # Intermediate Road Junctions / Waypoints (connecting the rural road network)
            "j_bypass_junction": {
                "name": "Southern Bypass Agri Link",
                "type": "junction",
                "lat": 17.2700,
                "lon": 78.3800,
                "district": "Rangareddy",
                "details": "Paved 2-lane State Highway feeder"
            },
            "j_mandal_crossroads": {
                "name": "Mandal Agri Crossing",
                "type": "junction",
                "lat": 17.3200,
                "lon": 78.4500,
                "district": "Hyderabad Suburb",
                "details": "Intersection of SH-4 and Market Arterial"
            },
            "j_outer_ring_toll": {
                "name": "Agri Cargo ORR Gateway",
                "type": "junction",
                "lat": 17.2400,
                "lon": 78.4000,
                "district": "Rangareddy",
                "details": "Toll-free agricultural haulage passage"
            },
            "j_east_corridor": {
                "name": "Eastern Agro Corridor Hub",
                "type": "junction",
                "lat": 17.3500,
                "lon": 78.6500,
                "district": "Yadadri",
                "details": "Dual-carriageway access route"
            },
            "j_north_highway": {
                "name": "North Kisan Link Express",
                "type": "junction",
                "lat": 17.5200,
                "lon": 78.4700,
                "district": "Medchal",
                "details": "Fast asphalt corridor connecting northern farms"
            },

            # Destination Facilities: Fertilizer Shops, Seed Stores, APMC Markets, Soil Labs, Warehouses, Irrigation Centers
            "dest_fert_iffco": {
                "name": "IFFCO Kisan Seva Fertilizer Depot",
                "type": "fertilizer_shop",
                "category": "Fertilizer Shop",
                "lat": 17.3400,
                "lon": 78.4600,
                "district": "Hyderabad South",
                "contact": "+91 94401 22331",
                "timings": "08:00 AM - 07:00 PM",
                "services": "Subsidized Urea, DAP, NPK 19:19:19, Biofertilizers, Micronutrients",
                "details": "Authorized government fertilizer depot with certified digital POS balance."
            },
            "dest_fert_coromandel": {
                "name": "Gromor Agro Fertilizer Center",
                "type": "fertilizer_shop",
                "category": "Fertilizer Shop",
                "lat": 17.2600,
                "lon": 78.3900,
                "district": "Rangareddy",
                "contact": "+91 98480 34512",
                "timings": "08:30 AM - 08:00 PM",
                "services": "Water-soluble fertilizers, humic acid, sulphur granules, organic compost",
                "details": "Direct dealership with certified agricultural grade nutrients."
            },
            "dest_seed_nsc": {
                "name": "National Seeds Corporation (NSC) Store",
                "type": "seed_store",
                "category": "Seed Store",
                "lat": 17.3600,
                "lon": 78.4800,
                "district": "Hyderabad Central",
                "contact": "+91 94411 77652",
                "timings": "09:00 AM - 06:00 PM",
                "services": "Certified Hybrid Paddy (BPT-5204, MTU-1010), Cotton BT-II, High-yield Maize, Green Gram",
                "details": "Government certified seed bank guaranteeing >98% germination purity."
            },
            "dest_seed_krishi": {
                "name": "Kisan Beej Bhandar & Seed Hub",
                "type": "seed_store",
                "category": "Seed Store",
                "lat": 17.1000,
                "lon": 78.2300,
                "district": "Shadnagar",
                "contact": "+91 97000 81234",
                "timings": "08:00 AM - 07:30 PM",
                "services": "Vegetable hybrid seeds, pulses, bio-fungicide treated oilseeds",
                "details": "Certified local dealer with pest-resistant seed varieties."
            },
            "dest_apmc_market": {
                "name": "APMC Agricultural Produce Market Yard",
                "type": "agricultural_market",
                "category": "Agricultural Market",
                "lat": 17.3750,
                "lon": 78.4900,
                "district": "Malakpet APMC",
                "contact": "+91 40 2455 1102",
                "timings": "04:00 AM - 06:00 PM",
                "services": "Live electronic auction, e-NAM portal, MSP procurement, weighing bridges",
                "details": "Principal state market committee with transparent daily price discovery."
            },
            "dest_market_bowenpally": {
                "name": "Bowenpally Agri & Vegetable Terminal",
                "type": "agricultural_market",
                "category": "Agricultural Market",
                "lat": 17.4750,
                "lon": 78.4920,
                "district": "Secunderabad",
                "contact": "+91 40 2775 8890",
                "timings": "03:30 AM - 05:00 PM",
                "services": "Direct farmer-to-buyer yards, vegetable grading, cold transport bays",
                "details": "High-volume wholesale hub processing over 1,200 metric tonnes daily."
            },
            "dest_soil_lab_govt": {
                "name": "District Soil Testing & Water Analysis Lab",
                "type": "soil_testing_lab",
                "category": "Soil Testing Lab",
                "lat": 17.3250,
                "lon": 78.4700,
                "district": "Rajendranagar PJTSAU",
                "contact": "+91 40 2401 5011",
                "timings": "09:30 AM - 05:30 PM",
                "services": "Macro & micronutrient testing, Soil Health Card issuance, EC/pH testing, heavy metals",
                "details": "State University accredited testing center delivering 12-parameter diagnostic reports."
            },
            "dest_warehouse_cwc": {
                "name": "Central Warehousing Corporation (CWC) Grain Silo",
                "type": "warehouse",
                "category": "Warehouse",
                "lat": 17.3100,
                "lon": 78.5300,
                "district": "LB Nagar / Hayathnagar",
                "contact": "+91 40 2412 8820",
                "timings": "24 Hours (Operations) / 08:00 AM - 08:00 PM (Receipts)",
                "services": "Scientific pest-proof storage, negotiable warehouse receipts (e-NWR), bank pledge loans",
                "details": "Capacity: 45,000 MT with moisture-controlled preservation chambers."
            },
            "dest_irrigation_center": {
                "name": "Jain & Netafim Smart Drip Irrigation Service Hub",
                "type": "irrigation_service",
                "category": "Irrigation Service Center",
                "lat": 17.2800,
                "lon": 78.4400,
                "district": "Shamshabad",
                "contact": "+91 94408 99120",
                "timings": "08:30 AM - 07:00 PM",
                "services": "Subsidized drip systems, solar water pumps, micro-sprinklers, venturi injectors, repairs",
                "details": "Authorized PMKSY subsidy partner providing on-farm installation and survey."
            }
        }

        # Build bidirectional road graph with road types, speed limits (km/h), and road conditions
        # Real-world topological graph representing rural roads, State Highways (SH), and National Highways (NH)
        self.adj = {}
        for node_id in self.nodes:
            self.adj[node_id] = []

        # Road segments: (nodeA, nodeB, road_quality_multiplier, speed_kmh, road_name)
        # road_quality_multiplier: 1.0 = asphalt highway, 1.15 = rural paved, 1.35 = unpaved tractor track
        edges = [
            ("v_ramapuram", "j_bypass_junction", 1.15, 45, "Ramapuram Rural Link Road"),
            ("v_ramapuram", "dest_fert_coromandel", 1.10, 50, "Mandal Canal Road"),
            ("j_bypass_junction", "dest_fert_coromandel", 1.05, 55, "SH-4 Feeder Expressway"),
            ("j_bypass_junction", "j_outer_ring_toll", 1.00, 70, "Outer Ring Service Road"),
            ("j_outer_ring_toll", "v_shamshabad_rural", 1.10, 50, "Shamshabad Kisan Way"),
            ("j_outer_ring_toll", "dest_irrigation_center", 1.05, 60, "Airport Agri Logistics Lane"),
            ("dest_fert_coromandel", "v_kothapet", 1.15, 45, "Kothapet Rural Road"),
            ("v_kothapet", "j_mandal_crossroads", 1.08, 55, "Rajendranagar Radial Pavement"),
            ("j_mandal_crossroads", "dest_fert_iffco", 1.02, 60, "Agro Mandi Radial Road"),
            ("j_mandal_crossroads", "dest_soil_lab_govt", 1.02, 50, "University Farm Road"),
            ("dest_soil_lab_govt", "dest_fert_iffco", 1.05, 55, "PJTSAU Research Avenue"),
            ("dest_fert_iffco", "dest_seed_nsc", 1.05, 50, "Mahatma Gandhi Market Highway"),
            ("dest_seed_nsc", "dest_apmc_market", 1.02, 45, "Malakpet Mandi Central Road"),
            ("dest_soil_lab_govt", "dest_warehouse_cwc", 1.05, 65, "Inner Ring Freight Corridor"),
            ("dest_fert_iffco", "dest_warehouse_cwc", 1.04, 60, "Grain Depot Bypass"),
            ("dest_warehouse_cwc", "j_east_corridor", 1.02, 70, "NH-65 Vijayawada Highway"),
            ("j_east_corridor", "v_choutuppal_rural", 1.05, 65, "Choutuppal Kisan Arterial"),
            ("v_shadnagar_rural", "dest_seed_krishi", 1.15, 40, "Shadnagar Village Link"),
            ("dest_seed_krishi", "j_outer_ring_toll", 1.05, 65, "NH-44 Bangalore Agro Highway"),
            ("v_kothapet", "j_north_highway", 1.02, 75, "PVNR Elevated Freight Connector"),
            ("j_north_highway", "dest_market_bowenpally", 1.04, 60, "North Mandi Access Road"),
            ("j_north_highway", "v_medchal_fields", 1.05, 65, "Medchal NH-44 Extension"),
            ("dest_market_bowenpally", "dest_seed_nsc", 1.05, 50, "Secunderabad - Koti Link"),
            ("dest_irrigation_center", "dest_soil_lab_govt", 1.05, 55, "Himayathsagar Lake Road"),
        ]

        for u, v, qual, speed, name in edges:
            dist = self._haversine(
                self.nodes[u]["lat"], self.nodes[u]["lon"],
                self.nodes[v]["lat"], self.nodes[v]["lon"]
            ) * qual  # actual road distance considering road geometry curvature
            time_hours = dist / speed
            time_mins = round(time_hours * 60, 1)
            dist_km = round(dist, 2)

            self.adj[u].append({
                "to": v,
                "distance_km": dist_km,
                "time_mins": time_mins,
                "speed_kmh": speed,
                "road_name": name
            })
            self.adj[v].append({
                "to": u,
                "distance_km": dist_km,
                "time_mins": time_mins,
                "speed_kmh": speed,
                "road_name": name
            })

    def _haversine(self, lat1, lon1, lat2, lon2):
        """
        Calculates great-circle distance between two geographic coordinates in kilometers.
        Guaranteed admissible and consistent heuristic for Euclidean/spherical A* search.
        """
        R = 6371.0  # Earth's mean radius in km
        phi1 = math.radians(lat1)
        phi2 = math.radians(lat2)
        delta_phi = math.radians(lat2 - lat1)
        delta_lambda = math.radians(lon2 - lon1)

        a = (math.sin(delta_phi / 2.0) ** 2 +
             math.cos(phi1) * math.cos(phi2) * (math.sin(delta_lambda / 2.0) ** 2))
        c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
        return R * c

    def heuristic(self, node_id, goal_id, optimization="distance"):
        """
        Admissible heuristic function h(n).
        - For distance optimization: Haversine distance in km.
        - For time optimization: Haversine distance divided by maximum network speed (80 km/h) * 60 mins.
        """
        node = self.nodes[node_id]
        goal = self.nodes[goal_id]
        h_dist = self._haversine(node["lat"], node["lon"], goal["lat"], goal["lon"])

        if optimization == "time":
            # Maximum possible speed in road network = 80 km/h
            # h(n) in minutes = (h_dist / 80) * 60
            return (h_dist / 80.0) * 60.0
        return h_dist

    def find_route_astar(self, start_id, goal_id, optimization="distance"):
        """
        Genuine A* Search Algorithm Execution.
        Formula: f(n) = g(n) + h(n)
        Returns the optimal path, costs, explored nodes, and visual telemetry.
        """
        if start_id not in self.nodes or goal_id not in self.nodes:
            raise ValueError(f"Invalid start ({start_id}) or goal ({goal_id}) node")

        if start_id == goal_id:
            node = self.nodes[start_id]
            return {
                "success": True,
                "path": [start_id],
                "path_nodes": [node],
                "total_distance_km": 0.0,
                "total_time_mins": 0.0,
                "explored_nodes_count": 1,
                "execution_steps": [],
                "optimization": optimization
            }

        # Priority queue stores tuples: (f_score, counter, current_node, g_score, path, edges_traversed)
        open_set = []
        counter = 0

        # g_score[node] is the cost of the cheapest path from start to node currently known
        g_score = {node_id: float('inf') for node_id in self.nodes}
        g_score[start_id] = 0.0

        # f_score[node] = g_score[node] + h(node)
        h_start = self.heuristic(start_id, goal_id, optimization)
        f_score = {node_id: float('inf') for node_id in self.nodes}
        f_score[start_id] = h_start

        # Push start node to Open Set
        heapq.heappush(open_set, (h_start, counter, start_id, 0.0, [start_id], []))

        closed_set = set()
        execution_steps = []
        iterations = 0

        while open_set:
            iterations += 1
            current_f, _, current_node, current_g, path, edges_traversed = heapq.heappop(open_set)

            if current_node in closed_set:
                continue

            closed_set.add(current_node)

            h_val = self.heuristic(current_node, goal_id, optimization)
            step_record = {
                "iteration": iterations,
                "current_node": current_node,
                "node_name": self.nodes[current_node]["name"],
                "g_cost": round(current_g, 2),
                "h_heuristic": round(h_val, 2),
                "f_total": round(current_f, 2),
                "open_nodes_count": len(open_set),
                "closed_nodes_count": len(closed_set)
            }
            execution_steps.append(step_record)

            # Destination Reached! Reconstruct optimal solution
            if current_node == goal_id:
                # Calculate aggregate path distance and travel time
                total_distance = sum(edge["distance_km"] for edge in edges_traversed)
                total_time = sum(edge["time_mins"] for edge in edges_traversed)

                # Reconstruct full node details for Leaflet display
                path_nodes_details = []
                for p_id in path:
                    n_info = self.nodes[p_id].copy()
                    n_info["id"] = p_id
                    path_nodes_details.append(n_info)

                return {
                    "success": True,
                    "algorithm": "A* Search Algorithm (A-Star)",
                    "formula": "f(n) = g(n) + h(n)",
                    "start_node": self.nodes[start_id],
                    "destination_node": self.nodes[goal_id],
                    "optimization": optimization,
                    "path": path,
                    "path_nodes": path_nodes_details,
                    "legs": edges_traversed,
                    "total_distance_km": round(total_distance, 2),
                    "total_time_mins": round(total_time, 1),
                    "estimated_fuel_liters": round(total_distance * 0.08, 2), # average tractor / pickup 12.5 km/l
                    "estimated_transport_cost_inr": round(total_distance * 18.0 + 150.0, 2),
                    "explored_nodes_count": len(closed_set),
                    "total_graph_nodes": len(self.nodes),
                    "execution_steps": execution_steps
                }

            # Explore all adjacent neighbors
            for neighbor in self.adj[current_node]:
                nbr_id = neighbor["to"]
                if nbr_id in closed_set:
                    continue

                edge_cost = neighbor["distance_km"] if optimization == "distance" else neighbor["time_mins"]
                tentative_g = current_g + edge_cost

                if tentative_g < g_score[nbr_id]:
                    # Found a strictly superior path to this neighbor!
                    g_score[nbr_id] = tentative_g
                    h_nbr = self.heuristic(nbr_id, goal_id, optimization)
                    f_nbr = tentative_g + h_nbr
                    f_score[nbr_id] = f_nbr
                    counter += 1

                    new_path = path + [nbr_id]
                    new_edges = edges_traversed + [neighbor]

                    heapq.heappush(open_set, (f_nbr, counter, nbr_id, tentative_g, new_path, new_edges))

        return {
            "success": False,
            "error": "No connected road route found between selected points.",
            "explored_nodes_count": len(closed_set)
        }

    def get_all_services(self, category=None):
        """
        Return list of agricultural destination facilities filtered optionally by category
        """
        results = []
        for n_id, data in self.nodes.items():
            if data["type"] not in ["village", "junction"]:
                if category and category != "all" and data["type"] != category:
                    continue
                item = data.copy()
                item["id"] = n_id
                results.append(item)
        return results

    def get_all_villages(self):
        """
        Return list of selectable starting farming villages/zones
        """
        results = []
        for n_id, data in self.nodes.items():
            if data["type"] == "village":
                item = data.copy()
                item["id"] = n_id
                results.append(item)
        return results

# Singleton instance
route_finder = AStarRouteFinder()
