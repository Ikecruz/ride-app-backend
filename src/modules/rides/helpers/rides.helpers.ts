import { Point } from "redis-om";

export class RidesHelpers {

   /**
    * The function calculates the distance between two points on a sphere.
    * @param {Point} location1 - The first location.
    * @param {Point} location2 - The location of the user.
    * @returns The distance between two points on a sphere.
    */
    static distance(location1:Point, location2:Point) {
        /* The radius of the earth in kilometers. */
        const R = 6371; 
        const lat1 = location1.latitude;
        const lon1 = location1.longitude;
        const lat2 = location2.latitude;
        const lon2 = location2.longitude;
    
        /* *|MARCADOR_CURSOR|* */
        const dLat = (lat2 - lat1) * (Math.PI / 180);
        const dLon = (lon2 - lon1) * (Math.PI / 180);
        const lat1Rad = lat1 * (Math.PI / 180);
        const lat2Rad = lat2 * (Math.PI / 180);
    
        /* Calculating the distance between two points on a sphere. */
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1Rad) * Math.cos(lat2Rad);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const d = R * c;
    
        return d;
    }
    
}