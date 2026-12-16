export type ReviewOrder = {
    id: number,
    user_id : number,
    order_id : string,
    product_id : number,
    product_name : string,
    size: number,
    color: string,
    image_url: string,
    star: number,
    content: string,
    quanlity:number,
    date: string,
    isReviewed:boolean
}