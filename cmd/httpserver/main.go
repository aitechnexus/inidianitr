package main

import (
	"fmt"
	"log"
	"net/http"

	"indiaitfiling/services/taxcalc"
)

func main() {
	mux := http.NewServeMux()
	// Mount taxcalc routes
	mux.Handle("/", taxcalc.Handler())

	addr := ":8080"
	fmt.Println("Technoflare taxcalc mock server listening on", addr)
	fmt.Println("POST http://localhost:8080/taxcalc/demo123/calculate")
	if err := http.ListenAndServe(addr, mux); err != nil {
		log.Fatal(err)
	}
}


