/** How many photos Load More adds. 0 or a wrong value would show none, so those count as 10. */
const photosPerLoad = (value) => Math.max(1, parseInt(value, 10) || 10);

export default photosPerLoad;
