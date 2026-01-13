/*
deno run --allow-net --allow-env usage.ts
*/
// usage.ts
import { CFuelcloud, fetchAllPages, fetchItemByField } from "./module.ts";
import { Driver, Product, Site, Tank, Timezone, Transaction, Vehicle } from "./types.ts";

const fuelcloud: CFuelcloud = {
  base_uri: Deno.env.get("FUELCLOUD_BASE_URI") || "https://api.fuelcloud.com/rest",
  version: Deno.env.get("FUELCLOUD_VERSION") ||'/v1.0',
  access_token: Deno.env.get("FUELCLOUD_ACCESS_TOKEN"),
  expires_at: Deno.env.get("FUELCLOUD_TOKEN_EXPIRES_AT") ? new Date(Deno.env.get("FUELCLOUD_TOKEN_EXPIRES_AT")!) : undefined,
  refresh_token: Deno.env.get("FUELCLOUD_REFRESH_TOKEN"),
};
console.log('fuelcloud', fuelcloud);

// const drivers: Driver[] = await fetchAllPages<Driver>(fuelcloud, 'driver', { "filter[status]": 1 });
// console.log(drivers);

// const driver = await fetchItemByField<Driver>(fuelcloud, "driver", "code", "XJW9672", {});
// console.log(driver);

// const products: Product[] = await fetchAllPages<Product>(fuelcloud,'product',{ "filter[status]": 1 });
// console.log(products);

// const sites: Site[] = await fetchAllPages<Site>(fuelcloud,'site', { "filter[status]": 1 });
// console.log(sites);

// const tanks: Tank[] = await fetchAllPages<Tank>(fuelcloud,'tank', { "filter[status]": 1 });
// console.log(tanks);

// const timezones: Timezone[] = await fetchAllPages<Timezone>(fuelcloud,'timezones', { "filter[status]": 1 });
// console.log(timezones);

// const transactions: Transaction[] = await fetchAllPages<Transaction>(fuelcloud,'transaction',{
//   start_date: '2024-01-22T00:00:00.0000000',
//   end_date: '2024-11-22T23:59:59.0000000',
//   "filter[transaction_type]": 2
// });
// console.log(transactions);

// const vehicles: Vehicle[] = await fetchAllPages<Vehicle>(fuelcloud, "vehicle", { "filter[status]": 1 });
// console.log(vehicles);

const vehicle = await fetchItemByField<Vehicle>(fuelcloud, "vehicle", "code", "PRZ3049", {});
console.log(vehicle);

console.log('fuelcloud',fuelcloud);