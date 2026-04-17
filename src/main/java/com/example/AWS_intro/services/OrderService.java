package com.example.AWS_intro.services;

import com.example.AWS_intro.entities.Order;
import com.example.AWS_intro.entities.OrderItem;
import com.example.AWS_intro.repositories.OrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class OrderService {

    @Autowired
    private OrderRepository repository;

    // ✅ CREATE ORDER WITH ITEMS
    public Order create(Order order) {

        if (order.getOrderItems() != null) {
            for (OrderItem item : order.getOrderItems()) {
                item.setOrder(order); // 🔥 VERY IMPORTANT
            }
        }

        return repository.save(order);
    }

    // ✅ UPDATE ORDER + ITEMS
    public Order update(Long id, Order newData) {

        Order existing = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        // Update basic fields
        existing.setUserId(newData.getUserId());
        existing.setTitle(newData.getTitle());
        existing.setCategory(newData.getCategory());
        existing.setPrice(newData.getPrice());
        existing.setStatus(newData.getStatus());
        existing.setOrderDate(newData.getOrderDate());
        existing.setScheduledFor(newData.getScheduledFor());
        existing.setAddress(newData.getAddress());

        // 🔥 HANDLE ORDER ITEMS (IMPORTANT)
        if (existing.getOrderItems() != null) {
            existing.getOrderItems().clear(); // remove old items
        }

        if (newData.getOrderItems() != null) {
            for (OrderItem item : newData.getOrderItems()) {
                item.setOrder(existing); // set relationship
                existing.getOrderItems().add(item);
            }
        }

        return repository.save(existing);
    }

    // ✅ GET ALL
    public List<Order> getAll() {
        return repository.findAll();
    }

    // ✅ GET BY ID
    public Order getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found"));
    }

    // ✅ GET BY USER
    public List<Order> getByUserId(Long userId) {
        return repository.findAllByUserId(userId);
    }

    // ✅ DELETE
    public void delete(Long id) {
        repository.deleteById(id);
    }
}