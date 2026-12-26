package com.carewell.hms.model;

public class Doctor {
    private String id;
    private String name;
    private String spec;
    private String phone;
    private String pin;

    public Doctor() {}

    public Doctor(String id, String name, String spec, String phone, String pin) {
        this.id = id;
        this.name = name;
        this.spec = spec;
        this.phone = phone;
        this.pin = pin;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getSpec() { return spec; }
    public void setSpec(String spec) { this.spec = spec; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getPin() { return pin; }
    public void setPin(String pin) { this.pin = pin; }
}