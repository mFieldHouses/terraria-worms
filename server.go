package main

import (
	"fmt"
	"html/template"
	"log"
	"net/http"
)

var fileServer http.Handler = http.FileServer(http.Dir("."))
var homeDir string = ""

func handler(w http.ResponseWriter, r *http.Request) {
	// fmt.Println("handling webpage request:", r.RequestURI)
	t, err := template.ParseFiles("index.html")
	if (err != nil) { panic(err) }

	t.Execute(w, nil)
}

func main() {
	fmt.Println("Server running!")

	http.HandleFunc("/", handler)
	
	http.Handle("/src/", fileServer)

    log.Fatal(http.ListenAndServe(":8080", nil))
}